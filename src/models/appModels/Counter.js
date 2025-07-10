const mongoose = require('mongoose');
const { BaseService } = require('@/services/baseService');

const schema_values = {
  ...BaseService.getSchema(['removed']),

  keyId: { type: String, required: true },
  year: { type: Number, required: true },
  sequence_value: { type: Number, required: true },
};

const schema = new mongoose.Schema(schema_values);
BaseService.getSchemaIndex(Object.keys(schema_values)).forEach((key) => schema.index(key));

module.exports = mongoose.model('Counter', schema);
