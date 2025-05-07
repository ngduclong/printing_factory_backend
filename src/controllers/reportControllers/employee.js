const mongoose = require('mongoose');

const { Models } = require('@/models/utils/models');
const { BaseUtils } = require('@/models/utils/baseUtils');
const { TaskUtils } = require('@/models/utils/taskUtils');
const { ReportEmployeeUtils } = require('@/models/utils/reports/reportEmployeeUtils');

const { Reponses, Logger } = require('@/helpers');

const paginatedList = async (req, res) => {
  const Model = mongoose.model('Task');

  let {
    page,
    limit,
    items,
    sortBy = 'startDate',
    sortValue = 1,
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

  const query = [
    ...BaseUtils.getFilterLookup(),
    ...TaskUtils.getLookup(),
    // {
    //   $match: { ...fields },
    // },
    ...ReportEmployeeUtils.getFilterResultTotalSummary(),
    {
      $match: { ...fields },
    },
  ];

  const pipeline = [
    {
      $match: {
        removed: false,
      },
    },
    {
      $facet: {
        result: [...query, ...sorts, ...BaseUtils.getFilterSkip(skip, limit)],
        count: [...query, ...BaseUtils.getFilterCount()],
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
      result.map((x) => ReportEmployeeUtils.parse(x)),
      pagination
    )
  );
};

module.exports = paginatedList;
