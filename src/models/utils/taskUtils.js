const mongoose = require('mongoose');
const { Models } = require('./models');
const { Texts, Dates, Logger } = require('@/helpers');

const { DeviceUtils } = require('./deviceUtils');
const { DeviceTypeUtils } = require('./deviceTypeUtils');
const { EmployeeUtils } = require('./employeeUtils');
const { WorkerUtils } = require('./workerUtils');
const { TaskItemUtils } = require('./taskItemUtils');
const { TaskItemEventUtils } = require('./taskItemEventUtils');
const { BaseUtils } = require('./baseUtils');

const { TASK_ITEM_STATUS, TASK_STATUS } = require('@/constants');
const Task = require('../appModels/Task');

exports.TaskUtils = {
  basicFields: ['description'],
  populateFields: [
    'name',
    'quantity',
    'productName',
    'productSize',
    'docDate',
    'complatedDate',
    'status',
  ],

  getLookup: function (alias = '') {
    // const Model = mongoose.model('Task');
    return [...TaskItemUtils.getLookup(`${alias ? alias + '.' : ''}items`)];
  },

  getFilterResultProject: function (alias = '') {
    return {
      ...BaseUtils.getResultProjectObjects(alias, false, [
        '_id',
        ...this.basicFields,
        ...this.populateFields,
      ]),
      items: {
        ...BaseUtils.getResultProjectObjects('$items', false, [
          ...TaskItemUtils.populateFields,
          ...BaseUtils.populateFields,
        ]),
        ...BaseUtils.getResultProjectObjects('$items'),
      },
    };
  },

  getFilterResultTotalSummary: function () {
    return [
      {
        $group: {
          _id: {
            taskId: '$_id',
            itemId: '$items._id',
          },
          ...BaseUtils.getResultProjectObjects('$', true, [
            ...this.basicFields,
            ...this.populateFields,
            ...BaseUtils.populateFields,
            ...BaseUtils.dateFields,
          ]),
          createdBy: {
            $first: {
              ...BaseUtils.getResultProjectObjects('$createdBy', false, [
                '_id',
                ...BaseUtils.basicFields,
                ...BaseUtils.populateFields,
              ]),
            },
          },
          updatedBy: {
            $first: {
              ...BaseUtils.getResultProjectObjects('$updatedBy', false, [
                '_id',
                ...BaseUtils.basicFields,
                ...BaseUtils.populateFields,
              ]),
            },
          },

          items: {
            $first: {
              ...BaseUtils.getResultProjectObjects('$items', true, [
                ...TaskItemUtils.populateFields,
                ...BaseUtils.populateFields,
              ]),
            },
          },

          device: {
            $first: {
              ...BaseUtils.getResultProjectObjects('$items.device', true, [
                '_id',
                ...DeviceUtils.populateFields,
                ...BaseUtils.populateFields,
              ]),

              typeName: '$items.device.type.name',
              typeCode: '$items.device.type.code',

              // type: {
              //   ...BaseUtils.getResultProjectObjects('$items.device.type', true, [
              //     '_id',
              //     ...DeviceTypeUtils.populateFields,
              //     ...BaseUtils.populateFields,
              //   ]),
              // },
            },
          },

          total: { $sum: '$items.workers.total' },
          workers: {
            $addToSet: {
              ...BaseUtils.getResultProjectObjects('$items.workers', false, [
                '_id',
                ...WorkerUtils.populateFields,
                ...BaseUtils.populateFields,
              ]),

              employeeName: '$items.workers.employee.name',
              employeeCode: '$items.workers.employee.code',
              departmentName: '$items.workers.employee.department.name',
              // employee: {
              //   ...BaseUtils.getResultProjectObjects('$items.workers.employee', true, [
              //     '_id',
              //     ...EmployeeUtils.populateFields,
              //     ...BaseUtils.populateFields,
              //   ]),
              // },
            },
          },
        },
      },
      {
        $group: {
          _id: '$_id.taskId',
          ...BaseUtils.getResultProjectObjects('$', true, [
            ...this.basicFields,
            ...this.populateFields,
            ...BaseUtils.populateFields,
            ...BaseUtils.dateFields,
            'createdBy',
            'updatedBy',
          ]),

          items: {
            $push: {
              _id: '$_id.itemId',
              ...BaseUtils.getResultProjectObjects('$items', false, [
                ...TaskItemUtils.populateFields,
                ...BaseUtils.populateFields,
              ]),

              ...BaseUtils.getResultProjectObjects('$', false, ['total', 'workers', 'device']),
            },
          },
        },
      },
      {
        $set: {
          workers: {
            $sortArray: {
              input: '$workers',
              sortBy: { startDate: 1 },
            },
          },
        },
        $set: {
          items: {
            $sortArray: {
              input: '$items',
              sortBy: {
                startDate: 1,
              },
            },
          },
        },
      },
    ];
  },

  getFieldSelection: function (alias = '', isFirst = false) {
    return {
      ...BaseUtils.getResultProjectObjects(`$${alias ? alias : ''}`, isFirst),
      ...BaseUtils.getResultProjectObjects(`$${alias ? alias : ''}`, isFirst, [
        ...this.populateFields,
        ...BaseUtils.populateFields,
      ]),
    };
  },

  getPopulate: function (path = 'items') {
    return [
      {
        path: path,
        select: `${this.populateFields.join(' ')} ${BaseUtils.populateFields.join(' ')}`,
        populate: this.getPopulates(),
      },
    ];
  },

  getPopulates: function () {
    return TaskItemUtils.getPopulate();
  },

  setItem: async function (item) {
    if (!item) return null;

    item.updated = new Date();
    const body = {
      name: item.name,
      quantity: item.quantity,
      productName: item.productName,
      productSize: item.productSize,
      description: item.description,
      status: item.status,

      docDate: item.docDate,
      complatedDate: item.complatedDate,

      enabled: item.enabled,
      updated: item.updated,
      ...(await this.getKeyword(item)),
    };

    return this.parse(await Models.setItem(mongoose.model('Task'), item.id, body));
  },

  setStatus: async function (item) {
    if (!item) return null;

    item.completedDate = null;
    if (item.status === TASK_STATUS.Completed) {
      item.completedDate = new Date();
    }

    item.updated = new Date();
    const body = {
      status: item.status,
      completedDate: item.completedDate,
      updated: item.updated,
      ...(await this.getKeyword(item)),
    };

    return this.parse(await Models.setItem(mongoose.model('Task'), item.id, body));
  },

  getKeyword: async function (item) {
    const keyword = Texts.join([
      item.name,
      item.productName,
      item.quantity,
      item.productSize,
      item.status,
      item.description,
    ]);
    return {
      keywordShort: keyword,
      keyword: Texts.join([
        Dates.format(item.updated, true),
        Dates.format(item.created, true),
        Dates.format(item.docDate, true),
        Dates.format(item.complatedDate, true),
        keyword,
      ]),
    };
  },

  addTaskItem: async function (id, itemId) {
    const Model = mongoose.model('Task');
    return await Model.findByIdAndUpdate(id, { $push: { items: Models.parseObjectId(itemId) } });
  },

  getItem: async function (taskCode) {
    const Model = mongoose.model('Task');
    return Models.parseTask(
      await Models.getItem(Model, { name: taskCode, enabled: true }, this.getPopulates())
    );
  },

  isExistByCode: async function (code) {
    const Model = mongoose.model('Task');
    if (code) {
      const item = await Models.getItem(Model, { name: code, enabled: true });
      if (item) return true;
    }

    return false;
  },

  countingIncrementTask: async function (taskCode, eui, userCode, total, isLogout = false) {
    total = Texts.parseInt(total);

    if (isNaN(total)) {
      Logger.error(`Invalid total value`);
      return false;
    } else if (total <= 0) {
      Logger.error(`Total value must be greater than 0`);
      return false;
    }

    if (!taskCode || !eui || !userCode) {
      Logger.error(`Missing taskCode, eui or userCode value`);
      return false;
    }

    const employee = await EmployeeUtils.getItemByCode(userCode);
    if (!employee) {
      Logger.error(`Employee not found! => userCode: ${userCode}`);
      return false;
    }

    let device = await DeviceUtils.getItemByEui(eui);
    if (!device) device = await DeviceUtils.addItemByEui(eui);

    let task = await this.getItem(taskCode, device.id);
    if (!task) {
      Logger.error(`Task not found! => taskCode: ${taskCode}, deviceId: ${device.id}`);
      return false;
    }

    let taskItem = await task.items?.find((item) => item.device.id == device.id);

    // nếu status != Running thì update lại
    if (taskItem && taskItem.status != TASK_ITEM_STATUS.Running) {
      taskItem.status = TASK_ITEM_STATUS.Running;
      await TaskItemUtils.setStatus(taskItem);
    }

    // nếu không có taskItem thì tạo mới
    if (!taskItem) {
      taskItem = await TaskItemUtils.addItem(device.id);
      await this.addTaskItem(task.id, taskItem.id);
    }

    let worker = await taskItem.workers?.find(
      (item) => item.employee.id == employee.id && !item.endDate
    );

    // thay worker nếu total thay đổi
    if (worker && worker?.total > total) {
      worker.endDate = new Date();
      await WorkerUtils.setEndDate(worker);
      worker = null;
    }

    // nếu không có worker thì tạo mới
    if (!worker) {
      worker = await WorkerUtils.addItem(employee.id);
      await TaskItemUtils.addWorker(taskItem.id, worker.id);
    }

    // Nếu số đêm tăng thì cập nhật lại worker
    const increment = total - worker.total;
    if (increment > 0) {
      worker.total = total;
      await WorkerUtils.setTotal(worker);

      // thêm sự kiện cho taskItemEvent
      await TaskItemEventUtils.addItem(taskItem.id, worker.id, increment);
    }

    // Đăng xuất thì đóng worker và cập nhật trạng thái taskItem
    if (isLogout) {
      worker.endDate = new Date();
      await WorkerUtils.setEndDate(worker);

      if (await WorkerUtils.isAllStatusCompleted(taskItem.id)) {
        taskItem.status = TASK_ITEM_STATUS.Completed;
        await TaskItemUtils.setStatus(taskItem);

        if (task.status != TASK_STATUS.Processed) {
          if (await TaskItemUtils.isAllStatusCompleted(task.id)) {
            task.status = TASK_STATUS.Processed;
            await this.setStatus(task);
          }
        }
      }
    } else {
      if (task.status != TASK_STATUS.Processing) {
        task.status = TASK_STATUS.Processing;
        await this.setStatus(task);
      }
    }

    return true;
  },

  parse: function (model, isFlowEnabledChild = false, unsetItemRemoved = true) {
    if (!model) {
      return null;
    }
    if (model.removed && unsetItemRemoved) {
      return null;
    }

    let newData = BaseUtils.parse(model);
    if (newData.id || newData.name) {
      if (typeof model.quantity !== 'undefined') {
        newData.quantity = model.quantity;
      }

      if (typeof model.productName !== 'undefined') {
        newData.productName = model.productName;
      }

      if (typeof model.productSize !== 'undefined') {
        newData.productSize = model.productSize;
      }

      if (typeof model.docDate !== 'undefined') {
        newData.docDate = Dates.parse(model.docDate, true, false);
      }

      if (typeof model.complatedDate !== 'undefined') {
        newData.complatedDate = Dates.parse(model.complatedDate, false, false);
      }

      if (typeof model.status !== 'undefined') {
        newData.status = model.status;
      }

      if (typeof model.description !== 'undefined') {
        newData.description = model.description;
      }

      if (typeof model.items !== 'undefined') {
        newData.items = [];
        for (const taskItem of model.items) {
          let item = TaskItemUtils.parse(taskItem, true);
          if (item) {
            newData.items.push(item);
          }
        }
      }

      return newData;
    }

    return null;
  },
};
