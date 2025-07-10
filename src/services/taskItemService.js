const mongoose = require('mongoose');
const { Models } = require('@/models/utils/models');
const { Texts, Dates } = require('@/helpers');
const { TASK_ITEM_STATUS } = require('@/constants');

const { BaseService } = require('./baseService');
const { DeviceService } = require('./deviceService');
const { WorkerService } = require('./workerService');

exports.TaskItemService = {
  basicFields: ['description'],
  populateFields: ['startDate', 'completedDate', 'status'],

  getLookup: function (alias = '') {
    return [
      ...BaseService.getLookup(mongoose.model('TaskItem'), alias),
      ...DeviceService.getLookup(`${alias ? alias + '.' : ''}device`),
      ...WorkerService.getLookup(`${alias ? alias + '.' : ''}workers`),
    ];
  },

  getFilterResultProject: function (alias = '') {
    return {
      ...BaseService.getResultProjectObjects(alias, false, [
        ...this.basicFields,
        ...this.populateFields,
      ]),
      device: {
        ...BaseService.getResultProjectObjects('$device'),
        ...BaseService.getResultProjectObjects('$device', false, [
          '_id',
          ...DeviceService.populateFields,
          ...BaseService.populateFields,
        ]),
      },
      workers: {
        ...BaseService.getResultProjectObjects('$workers'),
        ...BaseService.getResultProjectObjects('$workers', false, [
          '_id',
          ...WorkerService.populateFields,
          ...BaseService.populateFields,
        ]),
      },
    };
  },

  // getFilterResultGroup: function (alias = '') {
  //   return {
  //     ...BaseService.getResultProjectObjects(`$${alias ? alias : ''}`),
  //     ...BaseService.getResultProjectObjects(`$${alias ? alias : ''}`, false, [
  //       'startDate',
  //       'completedDate',
  //       'description',
  //       'status',
  //     ]),
  //     device: {
  //       ...BaseService.getResultProjectObjects(`$${alias ? alias + '.' : ''}device`),
  //       ...BaseService.getResultProjectObjects(`$${alias ? alias + '.' : ''}device`, false, [
  //         'name',
  //         'code',
  //         'eui',
  //         'description',
  //       ]),
  //     },
  //     // workers: {
  //     //   $addToSet: {
  //     //     ...BaseService.getResultProjectObjects(`$${alias ? alias + '.' : ''}workers`),
  //     //     ...BaseService.getResultProjectObjects(`$${alias ? alias + '.' : ''}workers`, false, [
  //     //       'counting',
  //     //       'startDate',
  //     //       'endDate',
  //     //       'description',
  //     //     ]),
  //     //   },
  //     // },
  //   };
  // },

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
    return [...DeviceService.getPopulate('device'), ...WorkerService.getPopulate('workers')];
  },

  addItem: async function (
    deviceId,
    workerIds = [],
    startDate = new Date(),
    completedDate = null,
    description = null
  ) {
    let item = {
      status: TASK_ITEM_STATUS.Running,
      startDate: startDate,
      completedDate: completedDate,
      description: description,
      device: Models.parseObjectId(deviceId),
      workers: workerIds.map((workerId) => Models.parseObjectId(workerId)),
      updated: new Date(),
      created: new Date(),
    };

    const body = {
      device: item.device,
      workers: item.workers,
      startDate: item.startDate,
      completedDate: item.completedDate,
      description: item.description,
      status: item.status,
      enabled: true,
      created: item.created,
      updated: item.updated,
      createdBy: null,
      updatedBy: null,
      // ...(await this.getKeyword(item)),
    };

    return this.parse(await Models.addItem(mongoose.model('TaskItem'), body));
  },

  setItem: async function (item) {
    if (!item) return null;

    item.updated = new Date();
    const body = {
      description: item.description,
      status: item.status,

      startDate: item.startDate,
      endDate: item.endDate,

      device: item.device,
      workers: item.workers,

      enabled: item.enabled,
      updated: item.updated,
      // ...(await this.getKeyword(item)),
    };

    return this.parse(await Models.setItemById(mongoose.model('TaskItem'), item.id, body));
  },

  setStatus: async function (item) {
    if (!item) return null;

    item.completedDate = null;
    if (item.status === TASK_ITEM_STATUS.Completed) {
      item.completedDate = new Date();
    }

    item.updated = new Date();
    const body = {
      status: item.status,
      completedDate: item.completedDate,
      updated: item.updated,
      // ...(await this.getKeyword(item)),
    };

    return this.parse(await Models.setItemById(mongoose.model('TaskItem'), item.id, body));
  },

  setAllStatusCompletedByTaskId: async function (taskId) {
    const task = await Models.getItem(mongoose.model('Task'), { _id: taskId });

    if (task && task.items?.length)
      await mongoose
        .model('TaskItem')
        .updateMany({ _id: { $in: task.items } }, { $set: { status: TASK_ITEM_STATUS.Completed } });
  },

  getKeyword: async function (item) {
    const keyword = Texts.join([item.status, item.description]);
    return {
      keywordShort: keyword,
      keyword: Texts.join([
        Dates.format(item.updated, true),
        Dates.format(item.created, true),
        Dates.format(item.startDate, true),
        Dates.format(item.completedDate, true),
        keyword,
      ]),
    };
  },

  addWorker: async function (id, workerId) {
    return await mongoose.model('TaskItem').findByIdAndUpdate(
      id,
      {
        $push: { workers: Models.parseObjectId(workerId) },
      },
      { new: true }
    );
  },

  // getItem: async function (taskCode, deviceId) {
  //   const Model = mongoose.model('TaskItem');
  //   return this.parse(
  //     await Models.getItem(Model, { code: taskCode, device: deviceId, enabled: true })
  //   );
  // },

  parse: function (model, isFlowEnabledChild = false, unsetItemRemoved = true, isLimit = false) {
    if (!model) return null;
    if (model.removed && unsetItemRemoved) return null;

    let newData = BaseService.parse(model, isLimit);
    if (newData.id) {
      if (!isLimit) {
        BaseService.mergeObject(this.populateFields, model, newData);
        BaseService.mergeObject(this.basicFields, model, newData);

        if (typeof model.total !== 'undefined') newData.total = model.total;
        if (typeof model.startDate !== 'undefined')
          newData.startDate = Dates.parse(model.startDate, false, false);

        if (typeof model.completedDate !== 'undefined')
          newData.completedDate = Dates.parse(model.completedDate, false, false);

        if (typeof model.workers !== 'undefined') {
          newData.workers = [];
          for (const worker of model.workers) {
            let item = WorkerService.parse(worker, true);
            if (item) newData.workers.push(item);
          }
        }

        if (typeof model.device !== 'undefined') {
          newData.device = DeviceService.parse(model.device);
          if (typeof newData.device?.enabled !== 'undefined')
            if (isFlowEnabledChild && !newData.device?.enabled) newData.enabled = false;
        }
      }
    }

    return newData;
  },

  isAllStatusCompleted: async function (taskId) {
    const task = await mongoose.model('Task').findById(taskId).lean();
    const notCompletedCount = await mongoose.model('TaskItem').countDocuments({
      removed: false,
      enabled: true,
      _id: { $in: task.items },
      status: { $ne: TASK_ITEM_STATUS.Completed },
    });

    return notCompletedCount === 0;
  },

  objectToString: function (item) {
    return BaseService.objectToString(item, [
      ...this.basicFields,
      ...this.populateFields,
      'device',
      'workers',
    ]);
  },
};
