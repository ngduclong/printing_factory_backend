const mongoose = require('mongoose');
const { Models } = require('@/models/utils/models');
const { Texts, Dates, Logger } = require('@/helpers');

const { DeviceService } = require('./deviceService');
// const { DeviceTypeService } = require('./deviceTypeService');
const { EmployeeService } = require('./employeeService');
const { WorkerService } = require('./workerService');
const { TaskItemService } = require('./taskItemService');
const { TaskItemEventService } = require('./taskItemEventService');
const { PriceService } = require('./priceService');
const { BaseService } = require('./baseService');

const { TASK_ITEM_STATUS, TASK_STATUS } = require('@/constants');
const { PriceVersionService } = require('./priceVersionService');
const { SalaryVersionService } = require('./salaryVersionService');

exports.TaskService = {
  basicFields: ['description'],
  populateFields: [
    'name',
    'quantity',
    'productName',
    'productSize',
    'barcode',
    'contractNo',
    'customer',
    'docDate',
    'complatedDate',
    'status',
  ],

  getLookup: function (alias = '') {
    // const Model = mongoose.model('Task');
    return [...TaskItemService.getLookup(`${alias ? alias + '.' : ''}items`)];
  },

  getFilterResultProject: function (alias = '') {
    return {
      ...BaseService.getResultProjectObjects(alias, false, [
        '_id',
        ...this.basicFields,
        ...this.populateFields,
      ]),
      items: {
        ...BaseService.getResultProjectObjects('$items', false, [
          ...TaskItemService.populateFields,
          ...BaseService.populateFields,
        ]),
        ...BaseService.getResultProjectObjects('$items'),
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
          ...BaseService.getResultProjectObjects('$', true, [
            ...this.basicFields,
            ...this.populateFields,
            ...BaseService.populateFields,
            ...BaseService.dateFields,
          ]),
          createdBy: {
            $first: {
              ...BaseService.getResultProjectObjects('$createdBy', false, [
                '_id',
                ...BaseService.basicFields,
                ...BaseService.populateFields,
              ]),
            },
          },
          updatedBy: {
            $first: {
              ...BaseService.getResultProjectObjects('$updatedBy', false, [
                '_id',
                ...BaseService.basicFields,
                ...BaseService.populateFields,
              ]),
            },
          },

          items: {
            $first: {
              ...BaseService.getResultProjectObjects('$items', true, [
                ...TaskItemService.populateFields,
                ...BaseService.populateFields,
              ]),
            },
          },

          device: {
            $first: {
              ...BaseService.getResultProjectObjects('$items.device', true, [
                '_id',
                ...DeviceService.populateFields,
                ...BaseService.populateFields,
              ]),

              typeName: '$items.device.type.name',
              typeCode: '$items.device.type.code',

              // type: {
              //   ...BaseService.getResultProjectObjects('$items.device.type', true, [
              //     '_id',
              //     ...DeviceTypeService.populateFields,
              //     ...BaseService.populateFields,
              //   ]),
              // },
            },
          },

          total: { $sum: '$items.workers.total' },
          workers: {
            $addToSet: {
              ...BaseService.getResultProjectObjects('$items.workers', false, [
                '_id',
                ...WorkerService.populateFields,
                ...BaseService.populateFields,
              ]),

              employeeName: '$items.workers.employee.name',
              employeeCode: '$items.workers.employee.code',
              departmentName: '$items.workers.employee.department.name',
              // employee: {
              //   ...BaseService.getResultProjectObjects('$items.workers.employee', true, [
              //     '_id',
              //     ...EmployeeService.populateFields,
              //     ...BaseService.populateFields,
              //   ]),
              // },
            },
          },
        },
      },
      {
        $group: {
          _id: '$_id.taskId',
          ...BaseService.getResultProjectObjects('$', true, [
            ...this.basicFields,
            ...this.populateFields,
            ...BaseService.populateFields,
            ...BaseService.dateFields,
            'createdBy',
            'updatedBy',
          ]),

          items: {
            $push: {
              _id: '$_id.itemId',
              ...BaseService.getResultProjectObjects('$items', false, [
                ...TaskItemService.populateFields,
                ...BaseService.populateFields,
              ]),

              ...BaseService.getResultProjectObjects('$', false, ['total', 'workers', 'device']),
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
      ...BaseService.getResultProjectObjects(`$${alias ? alias : ''}`, isFirst),
      ...BaseService.getResultProjectObjects(`$${alias ? alias : ''}`, isFirst, [
        ...this.populateFields,
        ...BaseService.populateFields,
      ]),
    };
  },

  getPopulate: function (path = 'items') {
    return [
      {
        path: path,
        select: `${this.populateFields.join(' ')} ${BaseService.populateFields.join(' ')}`,
        populate: this.getPopulates(),
      },
    ];
  },

  getPopulates: function () {
    return TaskItemService.getPopulate();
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
      // ...(await this.getKeyword(item)),
    };

    return this.parse(await Models.setItemById(mongoose.model('Task'), item.id, body));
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
      // ...(await this.getKeyword(item)),
    };

    return this.parse(await Models.setItemById(mongoose.model('Task'), item.id, body));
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
    return await mongoose
      .model('Task')
      .findByIdAndUpdate(id, { $push: { items: Models.parseObjectId(itemId) } });
  },

  getItem: async function (taskCode) {
    return this.parse(
      await Models.getItem(
        mongoose.model('Task'),
        { name: taskCode, enabled: true },
        this.getPopulates()
      )
    );
  },

  isExistByCode: async function (code) {
    if (code) {
      const item = await Models.getItem(mongoose.model('Task'), { name: code, enabled: true });
      if (item) return true;
    }

    return false;
  },

  getItemCanRunningByCode: async function (code) {
    if (code) {
      const item = await Models.getItem(mongoose.model('Task'), {
        name: code,
        enabled: true,
        status: { $ne: TASK_STATUS.Completed },
      });
      if (item) return item;
    }

    return null;
  },

  isExistByCodeNotCompleted: async function (code) {
    if (code) {
      const item = await Models.getItem(mongoose.model('Task'), {
        name: code,
        enabled: true,
        status: { $ne: TASK_STATUS.Completed },
      });
      if (item) return true;
    }

    return false;
  },

  countingIncrementTask: async function (
    taskCode,
    eui,
    userCode,
    priceCode,
    total,
    isLogout = false
  ) {
    total = Texts.parseInt(total);

    if (isNaN(total)) {
      Logger.error(`Invalid total value`);
      return false;
    } else if (total <= 0) {
      return false;
    }

    if (!taskCode || !eui || !userCode || !priceCode) {
      Logger.error(`Missing taskCode, eui, userCode or priceCode value`);
      return false;
    }

    const employee = await EmployeeService.getItemByCode(userCode);
    if (!employee) {
      Logger.error(`Employee not found! => userCode: ${userCode}`);
      return false;
    }

    let price = await PriceService.getItemCanRunningByCode(priceCode);
    if (!price) {
      Logger.error(`Price not found! => priceCode: ${priceCode}`);
      return false;
    }

    let device = await DeviceService.getItemByEui(eui);
    if (!device) {
      Logger.error(`Device not found! => Eui: ${eui}`);
      return false;
    }
    // if (!device) device = await DeviceService.addItemByEui(eui);

    let task = await this.getItem(taskCode, device.id);
    if (!task) {
      Logger.error(`Task not found! => taskCode: ${taskCode}, deviceId: ${device.id}`);
      return false;
    }

    let taskItem = await task.items?.find((item) => item.device.id == device.id);

    // Nếu logout thì TaskItem không tồn tại hoặc không ở trạng thái "Running" thì thoát
    if (isLogout) {
      if (!taskItem || (taskItem && taskItem.status != TASK_ITEM_STATUS.Running)) {
        Logger.error(
          `There is no Taskitem in the running state to logout: ${taskCode}, deviceId: ${device.id}`
        );
        return false;
      }
    }

    // nếu status != Running thì update lại
    if (taskItem && taskItem.status != TASK_ITEM_STATUS.Running) {
      taskItem.status = TASK_ITEM_STATUS.Running;
      await TaskItemService.setStatus(taskItem);
    }

    // nếu không có taskItem thì tạo mới
    if (!taskItem) {
      taskItem = await TaskItemService.addItem(device.id);
      await this.addTaskItem(task.id, taskItem.id);
    }

    let worker = await taskItem.workers?.find(
      (item) => item.employee.id == employee.id && !item.endDate
    );

    // thay worker nếu total thay đổi
    if (worker && worker?.total > total) {
      worker.endDate = new Date();
      await WorkerService.setEndDate(worker);

      // nếu logout thì không tạo worker mới
      if (!isLogout) worker = null;
    }

    // nếu không có worker thì tạo mới
    if (!worker) {
      worker = await WorkerService.addItem(
        employee.id,
        price._id,
        employee.salaryVersion?._id || null,
        price.priceVersion?._id || null
      );
      SalaryVersionService.setUsed(employee.salaryVersion?._id || null);
      PriceVersionService.setUsed(price.priceVersion?._id || null);

      await TaskItemService.addWorker(taskItem.id, worker.id);
    }

    // Nếu số đêm tăng thì cập nhật lại worker
    const increment = total - worker.total;
    if (increment > 0) {
      worker.total = total;
      await WorkerService.setTotal(worker);

      // thêm sự kiện cho taskItemEvent
      await TaskItemEventService.addItem(taskItem.id, worker.id, increment);
    }

    // Đăng xuất thì đóng worker và cập nhật trạng thái taskItem
    if (isLogout) {
      worker.endDate = new Date();
      await WorkerService.setEndDate(worker);

      if (await WorkerService.isAllStatusCompleted(taskItem.id)) {
        taskItem.status = TASK_ITEM_STATUS.Completed;
        await TaskItemService.setStatus(taskItem);

        if (task.status != TASK_STATUS.Processed) {
          if (await TaskItemService.isAllStatusCompleted(task.id)) {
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

  parse: function (model, isFlowEnabledChild = false, unsetItemRemoved = true, isLimit = false) {
    if (!model) return null;
    if (model.removed && unsetItemRemoved) return null;

    let newData = BaseService.parse(model, isLimit);
    if (newData.id || newData.name) {
      if (!isLimit) {
        BaseService.mergeObject(this.populateFields, model, newData);
        BaseService.mergeObject(this.basicFields, model, newData);

        if (typeof model.docDate !== 'undefined')
          newData.docDate = Dates.parse(model.docDate, true, false);

        if (typeof model.complatedDate !== 'undefined')
          newData.complatedDate = Dates.parse(model.complatedDate, false, false);

        if (typeof model.items !== 'undefined') {
          newData.items = [];
          for (const taskItem of model.items) {
            if (taskItem.id || taskItem._id) {
              let item = TaskItemService.parse(taskItem, true);
              if (item) newData.items.push(item);
            }
          }
        }
      }
    }

    return newData;
  },

  objectToString: function (item) {
    return BaseService.objectToString(item, [...this.basicFields, ...this.populateFields, 'items']);
  },
};
