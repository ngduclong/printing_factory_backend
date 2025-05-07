const mongoose = require('mongoose');
const { BaseUtils } = require('@/models/utils/baseUtils');

const schema_values = {
  ...BaseUtils.getSchema(),

  employee: { type: mongoose.Schema.ObjectId, ref: 'Employee', required: true },
  total: { type: Number, default: 0 },

  startDate: { type: Date, index: true },
  endDate: { type: Date, index: true },

  description: { type: String, trim: true },
};

const schema = new mongoose.Schema(schema_values);
BaseUtils.getSchemaIndex(Object.keys(schema_values)).forEach((key) => schema.index(key));

module.exports = mongoose.model('Worker', schema);
