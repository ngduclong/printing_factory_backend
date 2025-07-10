const mongoose = require('mongoose');
const { BaseService } = require('@/services/baseService');
const { ACTION_LOG } = require('@/constants');

const schema_values = {
  ...BaseService.getSchema(['removed', 'keyword', 'keywordShort', 'created', 'createdBy']),

  model: {
    type: String,
    required: true,
  },

  modelId: {
    type: String,
    required: true,
  },

  action: {
    type: String,
    default: ACTION_LOG.Update,
    enum: [ACTION_LOG.Create, ACTION_LOG.Update, ACTION_LOG.Delete],
  },

  value: {
    type: String,
    required: false,
  },
};

const schema = new mongoose.Schema(schema_values);
BaseService.getSchemaIndex(Object.keys(schema_values)).forEach((key) => schema.index(key));

module.exports = mongoose.model('Log', schema);

schema.plugin(require('mongoose-autopopulate'));
