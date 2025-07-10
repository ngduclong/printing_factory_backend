const mongoose = require('mongoose');
const { BaseService } = require('@/services/baseService');
const { TASK_ITEM_STATUS } = require('@/constants');

const schema_values = {
  ...BaseService.getSchema(),

  startDate: { type: Date, index: true },
  completedDate: { type: Date, index: true },
  description: { type: String, trim: true },

  device: { type: mongoose.Schema.ObjectId, ref: 'Device', required: true },
  workers: [{ type: mongoose.Schema.ObjectId, ref: 'Worker', default: [] }],

  status: {
    type: String,
    default: TASK_ITEM_STATUS.Pending,
    enum: [TASK_ITEM_STATUS.Pending, TASK_ITEM_STATUS.Running, TASK_ITEM_STATUS.Completed],
  },
};

const schema = new mongoose.Schema(schema_values);
BaseService.getSchemaIndex(Object.keys(schema_values)).forEach((key) => schema.index(key));

module.exports = mongoose.model('TaskItem', schema);
