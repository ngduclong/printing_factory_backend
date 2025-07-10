const mongoose = require('mongoose');
const { BaseService } = require('@/services/baseService');

const schema_values = {
  ...BaseService.getSchema(),

  name: { type: String, required: true },
  code: { type: String, trim: true, index: true },
  description: { type: String, trim: true },
};

const schema = new mongoose.Schema(schema_values);
BaseService.getSchemaIndex(Object.keys(schema_values)).forEach((key) => schema.index(key));

module.exports = mongoose.model('DeviceType', schema);
