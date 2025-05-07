const mongoose = require('mongoose');
const { Models } = require('./models');
const { Texts, Dates } = require('@/helpers');
const { TASK_ITEM_STATUS } = require('@/constants');

const { BaseUtils } = require('./baseUtils');
const { DeviceUtils } = require('./deviceUtils');
const { WorkerUtils } = require('./workerUtils');

exports.TaskItemEventUtils = {
  getLookup: function () {
    const TaskItemModel = mongoose.model('TaskItem');
    const WorkerModel = mongoose.model('Worker');
    return [
      {
        $lookup: {
          from: TaskItemModel.collection.name,
          localField: 'item',
          foreignField: '_id',
          as: 'item',
        },
      },
      {
        $unwind: {
          path: '$item',
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: WorkerModel.collection.name,
          localField: 'worker',
          foreignField: '_id',
          as: 'worker',
        },
      },
      {
        $unwind: {
          path: '$worker',
          preserveNullAndEmptyArrays: true,
        },
      },
    ];
  },

  getFilterResultProject: function (alias = '') {
    return {
      ...BaseUtils.getResultProjectObjects(alias, false, ['counting', 'status']),
      device: {
        ...BaseUtils.getResultProjectObjects('$item'),
        ...BaseUtils.getResultProjectObjects('$item', false, [
          'startDate',
          'completedDate',
          'description',
          'status',
        ]),
      },
      workers: {
        ...BaseUtils.getResultProjectObjects('$worker'),
        ...BaseUtils.getResultProjectObjects('$worker', false, [
          'counting',
          'startDate',
          'endDate',
          'description',
        ]),
      },
    };
  },

  getPopulates: function () {
    return [...DeviceUtils.getPopulate(), ...WorkerUtils.getPopulate()];
  },

  getPopulate: function () {
    return [
      {
        path: 'taskItemEvent',
        select: `${this.populateFields.join(' ')} ${BaseUtils.populateFields.join(' ')}`,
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
    const Model = mongoose.model('TaskItemEvent');
    return this.parse(
      await Models.getItem(Model, { code: taskCode, device: deviceId, enabled: true })
    );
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
      if (typeof model.counting !== 'undefined') {
        newData.counting = model.counting;
      }

      if (typeof model.item !== 'undefined') {
        newData.item = DeviceUtils.parse(model.item);
        if (typeof newData.item?.enabled !== 'undefined') {
          if (isFlowEnabledChild && !newData.item?.enabled) {
            newData.item = false;
          }
        }
      }

      if (typeof model.worker !== 'undefined') {
        newData.worker = DeviceUtils.parse(model.worker);
        if (typeof newData.worker?.enabled !== 'undefined') {
          if (isFlowEnabledChild && !newData.worker?.enabled) {
            newData.worker = false;
          }
        }
      }

      return newData;
    }

    return null;
  },
};
