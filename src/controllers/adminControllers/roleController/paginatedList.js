const { migrate } = require('./migrate');
const mongoose = require('mongoose');
const CenterModel = mongoose.model('Center');
const BookstoreModel = mongoose.model('Bookstore');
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
              from: CenterModel.collection.name,
              localField: 'centers',
              foreignField: '_id',
              as: 'centerInfo',
            },
          },
          {
            $unwind: {
              path: '$centerInfo',
              preserveNullAndEmptyArrays: true,
            },
          },
          {
            $lookup: {
              from: BookstoreModel.collection.name,
              localField: 'bookstores',
              foreignField: '_id',
              as: 'bookstoreInfo',
            },
          },
          {
            $unwind: {
              path: '$bookstoreInfo',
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
              name: { $first: '$name' },
              code: { $first: '$code' },
              isShowFhubTv: { $first: '$isShowFhubTv' },
              isFhubTvEditer: { $first: '$isFhubTvEditer' },
              isShowAutoTv: { $first: '$isShowAutoTv' },
              isClientGroupEditer: { $first: '$isClientGroupEditer' },
              isClientEditer: { $first: '$isClientEditer' },
              isVideoEditer: { $first: '$isVideoEditer' },
              created: { $first: '$created' },
              updated: { $first: '$updated' },
              keyword: { $first: '$keyword' },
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
              centers: {
                $addToSet: {
                  _id: '$centerInfo._id',
                  name: '$centerInfo.name',
                  code: '$centerInfo.code',
                  keyword: '$centerInfo.keyword',
                  enabled: '$centerInfo.enabled',
                  removed: '$centerInfo.removed',
                },
              },
              bookstores: {
                $addToSet: {
                  _id: '$bookstoreInfo._id',
                  name: '$bookstoreInfo.name',
                  code: '$bookstoreInfo.code',
                  keyword: '$bookstoreInfo.keyword',
                  enabled: '$bookstoreInfo.enabled',
                  removed: '$bookstoreInfo.removed',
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
