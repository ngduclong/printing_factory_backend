const mongoose = require('mongoose');
const { BaseService } = require('@/services/baseService');
const { TASK_STATUS } = require('@/constants');

const schema_values = {
  ...BaseService.getSchema(),

  name: { type: String, index: true },
  quantity: { type: Number },

  productName: { type: String },
  productSize: { type: String },

  barcode: { type: String },
  contractNo: { type: String },
  customer: { type: String },

  description: { type: String, trim: true },

  docDate: { type: Date, index: true, default: Date.now },
  complatedDate: { type: Date, index: true },
  status: {
    type: String,
    default: TASK_STATUS.Pending,
    enum: [
      TASK_STATUS.Pending,
      TASK_STATUS.Processing,
      TASK_STATUS.Processed,
      TASK_STATUS.Completed,
    ],
  },

  items: [{ type: mongoose.Schema.ObjectId, ref: 'TaskItem', default: [] }],
};

const schema = new mongoose.Schema(schema_values);
BaseService.getSchemaIndex(Object.keys(schema_values)).forEach((key) => schema.index(key));

module.exports = mongoose.model('Task', schema);
