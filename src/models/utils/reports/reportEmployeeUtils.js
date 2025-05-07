const { BaseUtils } = require('../baseUtils');

const { Texts, Dates } = require('@/helpers');

exports.ReportEmployeeUtils = {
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
          taskQuantity: {
            $first: '$quantity',
          },
          taskProductName: {
            $first: '$productName',
          },
          taskProductSize: {
            $first: '$productSize',
          },
          taskDocDate: {
            $first: '$docDate',
          },

          device_id: {
            $first: '$items.device._id',
          },
          deviceName: {
            $first: '$items.device.name',
          },
          deviceCode: {
            $first: '$items.device.code',
          },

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

  parse: function (model, isFlowEnabledChild = false, unsetItemRemoved = true) {
    if (!model) {
      return null;
    }
    if (model.removed && unsetItemRemoved) {
      return null;
    }

    let newData = BaseUtils.parse(model);
    if (newData.id) {
      if (typeof model.taskName !== 'undefined') {
        newData.taskName = model.taskName;
      }
      if (typeof model.taskQuantity !== 'undefined') {
        newData.taskQuantity = model.taskQuantity;
      }
      if (typeof model.taskProductName !== 'undefined') {
        newData.taskProductName = model.taskProductName;
      }
      if (typeof model.taskProductSize !== 'undefined') {
        newData.taskProductSize = model.taskProductSize;
      }
      if (typeof model.taskDocDate !== 'undefined') {
        newData.taskDocDate = Dates.parse(model.taskDocDate, false, false);
      }

      if (typeof model.deviceName !== 'undefined') {
        newData.deviceName = model.deviceName;
      }
      if (typeof model.deviceCode !== 'undefined') {
        newData.deviceCode = model.deviceCode;
      }

      if (typeof model.employeeName !== 'undefined') {
        newData.employeeName = model.employeeName;
      }
      if (typeof model.employeeCode !== 'undefined') {
        newData.employeeCode = model.employeeCode;
      }
      if (typeof model.departmentName !== 'undefined') {
        newData.departmentName = model.departmentName;
      }

      if (typeof model.workerTotal !== 'undefined') {
        newData.workerTotal = model.workerTotal;
      }

      if (typeof model.taskItemStatus !== 'undefined') {
        newData.taskItemStatus = model.taskItemStatus;
      }

      if (typeof model.workerDate !== 'undefined') {
        newData.workerDate = Dates.parse(model.workerDate, false, false);
      }

      return newData;
    }

    return null;
  },
};
