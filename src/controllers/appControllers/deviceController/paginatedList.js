const { migrate } = require('./migrate');

const { Models } = require('@/models/utils/models');
const { BaseService } = require('@/services/baseService');
const { DeviceService } = require('@/services/deviceService');

const { Reponses, Logger } = require('@/helpers');

const paginatedList = async (Model, req, res) => {
  let {
    page,
    limit,
    items,
    sortBy = 'created',
    sortValue = -1,
    filter,
    // equal,
    // q,
    // fields,
  } = req.body;
  sortBy = Models.parseSortBy(sortBy);
  page = page || 1;
  limit = parseInt(items) || 10;
  const skip = page * limit - limit;

  // fields = Models.getFilter(q, fields ? fields.split(',').map((x) => x.trim()) : []);
  let fields = Models.getFilters(filter);
  let sorts = Models.getSorts(sortBy, sortValue);

  const query = [
    ...BaseService.getFilterLookup(),
    ...DeviceService.getLookup(),
    {
      $match: { ...fields },
    },
  ];

  const pipeline = [
    {
      $match: {
        removed: false,
        // code: { $ne: 'DEFAULT' },
      },
    },
    {
      $facet: {
        result: [
          ...query,
          {
            $project: {
              ...BaseService.getFilterResultProject(),
              ...DeviceService.getFilterResultProject(),
            },
          },
          ...sorts,
          ...BaseService.getFilterSkip(skip, limit),
        ],
        count: [...query, ...BaseService.getFilterCount()],
      },
    },
  ];

  // Logger.log(JSON.stringify(pipeline[1].$facet.result));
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
