const mongoose = require('mongoose');

const { Models } = require('@/models/utils/models');
const { BaseService } = require('../baseService');
const { TaskService } = require('../taskService');

const { Dates } = require('@/helpers');

exports.ReportEmployeeService = {
  basicFields: [],
  populateFields: [
    'taskName',
    'taskQuantity',
    'taskProductName',
    'taskProductSize',
    'taskDocDate',
    'deviceName',
    'deviceCode',
    'employeeName',
    'employeeCode',
    'departmentName',
    'priceName',
    'priceCode',
    'workerTotal',
    'taskItemStatus',
    'workerDate',
  ],
  getFilterResultTotalSummary: function () {
    return [
      {
        $group: {
          _id: {
            taskId: '$_id',
            itemId: '$items._id',
            employeeId: '$items.workers.employee._id',
          },
          taskName: {
            $first: '$name',
          },
          // taskQuantity: {
          //   $first: '$quantity',
          // },
          taskProductName: {
            $first: '$productName',
          },
          // taskProductSize: {
          //   $first: '$productSize',
          // },
          taskDocDate: {
            $first: '$docDate',
          },

          device_id: {
            $first: '$items.device._id',
          },
          deviceName: {
            $first: '$items.device.name',
          },
          // deviceCode: {
          //   $first: '$items.device.code',
          // },

          employee_id: {
            $first: '$items.workers.employee._id',
          },
          employeeName: {
            $first: '$items.workers.employee.name',
          },
          employeeCode: {
            $first: '$items.workers.employee.code',
          },

          department_id: {
            $first: '$items.workers.employee.department._id',
          },
          departmentName: {
            $first: '$items.workers.employee.department.name',
          },

          price_id: {
            $first: '$items.workers.price._id',
          },
          priceName: {
            $first: '$items.workers.price.name',
          },
          priceCode: {
            $first: '$items.workers.price.code',
          },

          taskItemStatus: {
            $first: '$items.status',
          },

          workerDate: {
            $first: '$items.workers.startDate',
          },

          workerTotal: {
            $sum: '$items.workers.total',
          },
        },
      },
      {
        $match: {
          employeeName: { $ne: null },
        },
      },
    ];
  },

  parse: function (model, isFlowEnabledChild = false, unsetItemRemoved = true, isLimit = false) {
    if (!model) return null;
    if (model.removed && unsetItemRemoved) return null;

    let newData = BaseService.parse(model, isLimit);
    if (newData.id) {
      if (!isLimit) {
        BaseService.mergeObject(this.populateFields, model, newData);
        BaseService.mergeObject(this.basicFields, model, newData);

        if (typeof model.taskDocDate !== 'undefined')
          newData.taskDocDate = Dates.parse(model.taskDocDate, false, false);

        if (typeof model.workerDate !== 'undefined')
          newData.workerDate = Dates.parse(model.workerDate, false, false);
      }
    }

    return newData;
  },

  async getPaginatedList(page, limit, items, sortBy, sortValue, filter, q, fields) {
    const Model = mongoose.model('Task');

    sortBy = Models.parseSortBy(sortBy);
    page = page || 1;
    limit = parseInt(items) || 10;
    const skip = page * limit - limit;

    // fields = Models.getFilter(q, fields ? fields.split(',').map((x) => x.trim()) : []);
    fields = { ...Models.getFilters(filter) };
    let sorts = Models.getSorts(sortBy, sortValue);

    const query = [
      ...BaseService.getFilterLookup(),
      ...TaskService.getLookup(),
      // {
      //   $match: { ...fields },
      // },
      ...this.getFilterResultTotalSummary(),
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
          result: [...query, ...sorts, ...BaseService.getFilterSkip(skip, limit)],
          count: [...query, ...BaseService.getFilterCount()],
        },
      },
    ];

    // Logger.log(JSON.stringify(pipeline[1].$facet.result));
    return await Model.aggregate(pipeline);
  },
};
