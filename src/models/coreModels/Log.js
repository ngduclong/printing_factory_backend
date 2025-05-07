const mongoose = require('mongoose');
const { BaseUtils } = require('@/models/utils/baseUtils');

const schema_values = {
  ...BaseUtils.getSchema(['removed', 'keyword', 'keywordShort', 'created', 'createdBy']),

  model: {
    type: String,
    required: true,
  },
  action: {
    type: String,
    required: false,
  },

  Task: { type: mongoose.Schema.ObjectId, ref: 'Task' },
  TaskItem: { type: mongoose.Schema.ObjectId, ref: 'TaskItem' },
  Worker: { type: mongoose.Schema.ObjectId, ref: 'Worker' },
  Device: { type: mongoose.Schema.ObjectId, ref: 'Device' },
  DeviceType: { type: mongoose.Schema.ObjectId, ref: 'DeviceType' },
  Employee: { type: mongoose.Schema.ObjectId, ref: 'Employee' },
  Role: { type: mongoose.Schema.ObjectId, ref: 'Role' },
  User: { type: mongoose.Schema.ObjectId, ref: 'User' },
  Setting: { type: mongoose.Schema.ObjectId, ref: 'Setting' },

  value: {
    type: String,
    required: false,
  },
};

const schema = new mongoose.Schema(schema_values);
BaseUtils.getSchemaIndex(Object.keys(schema_values)).forEach((key) => schema.index(key));

module.exports = mongoose.model('Log', schema);

schema.plugin(require('mongoose-autopopulate'));
