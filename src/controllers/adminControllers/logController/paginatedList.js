const { migrate } = require('./migrate');
const mongoose = require('mongoose');
const UserModel = mongoose.model('User');
const SettingModel = mongoose.model('Setting');

const { Models } = require('@/models/utils/models');
const { Reponses } = require('@/helpers');

const paginatedList = async (Model, req, res) => {
  let {
    page,
    limit,
    items,
    sortBy = 'created',
    sortValue = -1,
    filter,
    equal,
    q,
    fields,
  } = req.body;
  sortBy = Models.parseSortBy(sortBy);
  page = page || 1;
  limit = parseInt(items) || 10;
  const skip = page * limit - limit;

  fields = Models.getFilter(q, fields ? fields.split(',').map((x) => x.trim()) : []);
  fields = { ...fields, ...Models.getFilters(filter) };
  let sorts = Models.getSorts(sortBy, sortValue);

  const pipeline = [
    {
      $match: {
        removed: false,
      },
    },
    {
      $facet: {
        result: [
          {
            $lookup: {
              from: SettingModel.collection.name,
              localField: 'Setting',
              foreignField: '_id',
              as: 'SettingInfo',
            },
          },
          {
            $unwind: {
              path: '$SettingInfo',
              preserveNullAndEmptyArrays: true,
            },
          },
          {
            $lookup: {
              from: UserModel.collection.name,
              localField: 'createdBy',
              foreignField: '_id',
              as: 'createdByInfo',
            },
          },
          {
            $unwind: {
              path: '$createdByInfo',
              preserveNullAndEmptyArrays: true,
            },
          },
          {
            $match: {
              ...fields,
            },
          },
          {
            $group: {
              _id: '$_id',
              model: { $first: '$model' },
              action: { $first: '$action' },
              Setting: {
                $first: {
                  _id: '$SettingInfo._id',
                  settingKey: '$SettingInfo.settingKey',
                  valueType: '$SettingInfo.valueType',
                  settingValue: '$SettingInfo.settingValue',
                  enabled: '$SettingInfo.enabled',
                },
              },
              value: { $first: '$value' },
              keyword: { $first: '$keyword' },
              created: { $first: '$created' },
              createdBy: {
                $first: {
                  _id: '$createdByInfo._id',
                  name: '$createdByInfo.name',
                  enabled: '$createdByInfo.enabled',
                  removed: '$createdByInfo.removed',
                },
              },
            },
          },
          ...sorts,
          {
            $skip: skip,
          },
          {
            $limit: limit,
          },
        ],
        count: [
          {
            $match: {
              ...fields,
            },
          },
          {
            $group: {
              _id: '$_id',
            },
          },
          {
            $count: 'totalCount',
          },
        ],
      },
    },
  ];

  const aggregationResult = await Model.aggregate(pipeline);

  const result = aggregationResult[0].result;
  const count = aggregationResult[0].count[0]?.totalCount ?? 0;

  // Calculating total pages
  const pages = Math.ceil(count / limit);
  const pagination = { page, pages, count };

  return res.status(200).json(
    Reponses.success(
      result.map((x) => migrate(x)),
      pagination
    )
  );
};

module.exports = paginatedList;
