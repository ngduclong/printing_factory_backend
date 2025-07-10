const mongoose = require('mongoose');
const { Models } = require('@/models/utils/models');

exports.CounterService = {
  increaseSequense: async function (keyId) {
    const year = new Date().getFullYear();
    const CounterModel = mongoose.model('Counter');

    let item = await Models.getItem(CounterModel, { keyId: keyId });
    if (!item) {
      item = await Models.addItem(CounterModel, {
        keyId: keyId,
        year: year,
        sequence_value: 0,
      });
    }

    switch (keyId) {
      case 'Price':
        break;
      default:
        if (item.year != year) {
          item.year = year;
          item.sequence_value = 0;
          item.save();
        }
    }

    const result = await CounterModel.findOneAndUpdate(
      { keyId: keyId },
      { $inc: { sequence_value: 1 } },
      { new: true }
    );

    if (!result) return null;

    return this.parse(keyId, result);
  },

  getSequenceValue: async function (keyId) {
    const item = await this.increaseSequense(keyId);
    return item?.value;
  },

  parse: async function (keyId, model) {
    if (!model) return null;

    let newData = {};

    if (model.id) newData.id = model.id;
    else if (model._id) newData.id = model._id;

    if (typeof model.keyId !== 'undefined') newData.keyId = model.keyId;
    if (typeof model.year !== 'undefined') newData.year = model.year;
    if (typeof model.sequence_value !== 'undefined') newData.sequence_value = model.sequence_value;
    if (newData.year && newData.sequence_value) {
      switch (keyId) {
        case 'Price':
          newData.value = `${newData.sequence_value.toString().padStart(5, '0')}`;
          break;
        default:
          newData.value = `${newData.year}${newData.sequence_value.toString().padStart(4, '0')}`;
          break;
      }
    }

    return newData;
  },
};
