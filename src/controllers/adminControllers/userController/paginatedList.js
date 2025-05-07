const { migrate } = require('./migrate');
const mongoose = require('mongoose');
const RoleModel = mongoose.model('Role');
const UserModel = mongoose.model('User');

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
            $lookup: {
              from: UserModel.collection.name,
              localField: 'updatedBy',
              foreignField: '_id',
              as: 'updatedByInfo',
            },
          },
          {
            $unwind: {
              path: '$updatedByInfo',
              preserveNullAndEmptyArrays: true,
            },
          },
          {
            $lookup: {
              from: RoleModel.collection.name,
              localField: 'roles',
              foreignField: '_id',
              as: 'roleInfo',
            },
          },
          {
            $unwind: {
              path: '$roleInfo',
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
              enabled: { $first: '$enabled' },
              email: { $first: '$email' },
              name: { $first: '$name' },
              created: { $first: '$created' },
              updated: { $first: '$updated' },
              keyword: { $first: '$keyword' },
              isAdmin: { $first: '$isAdmin' },
              createdBy: {
                $first: {
                  _id: '$createdByInfo._id',
                  name: '$createdByInfo.name',
                  enabled: '$createdByInfo.enabled',
                  removed: '$createdByInfo.removed',
                },
              },
              updatedBy: {
                $first: {
                  _id: '$updatedByInfo._id',
                  name: '$updatedByInfo.name',
                  enabled: '$updatedByInfo.enabled',
                  removed: '$updatedByInfo.removed',
                },
              },
              roles: {
                $addToSet: {
                  _id: '$roleInfo._id',
                  name: '$roleInfo.name',
                  code: '$roleInfo.code',
                  keyword: '$roleInfo.keyword',
                  enabled: '$roleInfo.enabled',
                  removed: '$roleInfo.removed',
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
          // {
          //   $lookup: {
          //     from: RoleModel.collection.name,
          //     localField: 'roles',
          //     foreignField: '_id',
          //     as: 'roleInfo'
          //   }
          // },
          // {
          //   $unwind: '$roleInfo'
          // },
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
