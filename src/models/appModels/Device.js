const mongoose = require('mongoose');
const { BaseService } = require('@/services/baseService');

const schema_values = {
  ...BaseService.getSchema(),

  name: { type: String, required: true },
  code: { type: String, index: true },
  description: { type: String, trim: true },
  eui: { type: String, index: true },

  type: { type: mongoose.Schema.ObjectId, ref: 'DeviceType', required: false },

  info: { type: String },
  action: { type: String },
  online: { type: Date, default: new Date('2020-01-01') },
};

const schema = new mongoose.Schema(schema_values);
BaseService.getSchemaIndex(Object.keys(schema_values)).forEach((key) => schema.index(key));

module.exports = mongoose.model('Device', schema);
