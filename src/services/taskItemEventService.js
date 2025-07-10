const mongoose = require('mongoose');
const { Models } = require('@/models/utils/models');

const { BaseService } = require('./baseService');
const { TaskItemService } = require('./taskItemService');
const { WorkerService } = require('./workerService');
const { DeviceService } = require('./deviceService');

exports.TaskItemEventService = {
  basicFields: [],
  populateFields: ['counting'],

  getLookup: function (alias = '') {
    if (alias)
      return [
        ...BaseService.getLookup(mongoose.model('TaskItemEvent'), alias),
        ...TaskItemService.getLookup(`${alias}.item`),
        ...WorkerService.getLookup(`${alias}.worker`),
      ];

    return [...TaskItemService.getLookup(`item`), ...WorkerService.getLookup(`${alias}.worker`)];
  },

  getFilterResultProject: function (alias = '') {
    return {
      ...BaseService.getResultProjectObjects(alias, false, [
        '_id',
        ...this.basicFields,
        ...this.populateFields,
      ]),
      item: {
        ...BaseService.getResultProjectObjects('$item', false, [
          '_id',
          ...TaskItemService.populateFields,
          ...BaseService.populateFields,
        ]),
      },
      worker: {
        ...BaseService.getResultProjectObjects('$worker', false, [
          '_id',
          ...WorkerService.populateFields,
          ...BaseService.populateFields,
        ]),
      },
    };
  },

  getPopulates: function () {
    return [...TaskItemService.getPopulate(), ...WorkerService.getPopulate()];
  },

  getPopulate: function () {
    return [
      {
        path: 'taskItemEvent',
        select: `${this.populateFields.join(' ')} ${BaseService.populateFields.join(' ')}`,
        populate: this.getPopulates(),
      },
    ];
  },

  addItem: async function (itemId, workerId, increment) {
    if (!itemId || !workerId || increment <= 0) return null;

    const body = {
      item: Models.parseObjectId(itemId),
      worker: Models.parseObjectId(workerId),
      counting: increment,
      created: new Date(),
    };

    return this.parse(await Models.addItem(mongoose.model('TaskItemEvent'), body));
  },

  getItem: async function (taskCode, deviceId) {
    return this.parse(
      await Models.getItem(mongoose.model('TaskItemEvent'), {
        code: taskCode,
        device: deviceId,
        enabled: true,
      })
    );
  },

  parse: function (model, isFlowEnabledChild = false, unsetItemRemoved = true, isLimit = false) {
    if (!model) return null;
    if (model.removed && unsetItemRemoved) return null;

    let newData = BaseService.parse(model, isLimit);
    if (newData.id) {
      if (!isLimit) {
        BaseService.mergeObject(this.populateFields, model, newData);
        BaseService.mergeObject(this.basicFields, model, newData);

        if (typeof model.item !== 'undefined') {
          newData.item = DeviceService.parse(model.item);
          if (typeof newData.item?.enabled !== 'undefined')
            if (isFlowEnabledChild && !newData.item?.enabled) newData.item = false;
        }

        if (typeof model.worker !== 'undefined') {
          newData.worker = DeviceService.parse(model.worker);
          if (typeof newData.worker?.enabled !== 'undefined')
            if (isFlowEnabledChild && !newData.worker?.enabled) newData.worker = false;
        }
      }
    }

    return newData;
  },
};
