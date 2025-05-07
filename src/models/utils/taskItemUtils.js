const mongoose = require('mongoose');
const { Models } = require('./models');
const { Texts, Dates } = require('@/helpers');
const { TASK_ITEM_STATUS } = require('@/constants');

const { BaseUtils } = require('./baseUtils');
const { DeviceUtils } = require('./deviceUtils');
const { WorkerUtils } = require('./workerUtils');

exports.TaskItemUtils = {
  basicFields: ['description'],
  populateFields: ['startDate', 'completedDate', 'status'],

  getLookup: function (alias = '') {
    return [
      ...BaseUtils.getLookup(mongoose.model('TaskItem'), alias),
      ...DeviceUtils.getLookup(`${alias ? alias + '.' : ''}device`),
      ...WorkerUtils.getLookup(`${alias ? alias + '.' : ''}workers`),
    ];
  },

  getFilterResultProject: function (alias = '') {
    return {
      ...BaseUtils.getResultProjectObjects(alias, false, [
        ...this.basicFields,
        ...this.populateFields,
      ]),
      device: {
        ...BaseUtils.getResultProjectObjects('$device'),
        ...BaseUtils.getResultProjectObjects('$device', false, [
          '_id',
          ...DeviceUtils.populateFields,
          ...BaseUtils.populateFields,
        ]),
      },
      workers: {
        ...BaseUtils.getResultProjectObjects('$workers'),
        ...BaseUtils.getResultProjectObjects('$workers', false, [
          '_id',
          ...WorkerUtils.populateFields,
          ...BaseUtils.populateFields,
        ]),
      },
    };
  },

  // getFilterResultGroup: function (alias = '') {
  //   return {
  //     ...BaseUtils.getResultProjectObjects(`$${alias ? alias : ''}`),
  //     ...BaseUtils.getResultProjectObjects(`$${alias ? alias : ''}`, false, [
  //       'startDate',
  //       'completedDate',
  //       'description',
  //       'status',
  //     ]),
  //     device: {
  //       ...BaseUtils.getResultProjectObjects(`$${alias ? alias + '.' : ''}device`),
  //       ...BaseUtils.getResultProjectObjects(`$${alias ? alias + '.' : ''}device`, false, [
  //         'name',
  //         'code',
  //         'eui',
  //         'description',
  //       ]),
  //     },
  //     // workers: {
  //     //   $addToSet: {
  //     //     ...BaseUtils.getResultProjectObjects(`$${alias ? alias + '.' : ''}workers`),
  //     //     ...BaseUtils.getResultProjectObjects(`$${alias ? alias + '.' : ''}workers`, false, [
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
    return [...DeviceUtils.getPopulate('device'), ...WorkerUtils.getPopulate('workers')];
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
      ...(await this.getKeyword(item)),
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
      ...(await this.getKeyword(item)),
    };

    return this.parse(await Models.setItem(mongoose.model('TaskItem'), item.id, body));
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
      ...(await this.getKeyword(item)),
    };

    return this.parse(await Models.setItem(mongoose.model('TaskItem'), item.id, body));
  },

  setAllStatusCompletedByTaskId: async function (taskId) {
    const TaskModel = mongoose.model('Task');
    const TaskItemModel = mongoose.model('TaskItem');

    const task = await Models.getItem(TaskModel, { _id: taskId });

    if (task && task.items?.length)
      await TaskItemModel.updateMany(
        { _id: { $in: task.items } },
        { $set: { status: TASK_ITEM_STATUS.Completed } }
      );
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
    const Model = mongoose.model('TaskItem');
    return await Model.findByIdAndUpdate(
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

  parse: function (model, isFlowEnabledChild = false, unsetItemRemoved = true) {
    if (!model) {
      return null;
    }
    if (model.removed && unsetItemRemoved) {
      return null;
    }

    let newData = BaseUtils.parse(model);
    if (newData.id) {
      if (typeof model.total !== 'undefined') {
        newData.total = model.total;
      }

      if (typeof model.startDate !== 'undefined') {
        newData.startDate = Dates.parse(model.startDate, false, false);
      }

      if (typeof model.completedDate !== 'undefined') {
        newData.completedDate = Dates.parse(model.completedDate, false, false);
      }

      if (typeof model.description !== 'undefined') {
        newData.description = model.description;
      }

      if (typeof model.status !== 'undefined') {
        newData.status = model.status;
      }

      if (typeof model.workers !== 'undefined') {
        newData.workers = [];
        for (const worker of model.workers) {
          let item = WorkerUtils.parse(worker, true);
          if (item) {
            newData.workers.push(item);
          }
        }
      }

      if (typeof model.device !== 'undefined') {
        newData.device = DeviceUtils.parse(model.device);
        if (typeof newData.device?.enabled !== 'undefined') {
          if (isFlowEnabledChild && !newData.device?.enabled) {
            newData.enabled = false;
          }
        }
      }

      return newData;
    }

    return null;
  },

  isAllStatusCompleted: async function (taskId) {
    const Model = mongoose.model('TaskItem');
    const TaskModel = mongoose.model('Task');

    const task = await TaskModel.findById(taskId).lean();
    const total = task.items.length;

    const completedCount = await Model.countDocuments({
      _id: { $in: task.items },
      status: TASK_ITEM_STATUS.Completed,
    });

    return completedCount === total;
  },
};
