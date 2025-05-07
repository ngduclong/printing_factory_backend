const mongoose = require('mongoose');
const { BaseUtils } = require('@/models/utils/baseUtils');

const schema_values = {
  ...BaseUtils.getSchema(),

  name: {
    type: String,
    required: true,
  },
  code: {
    type: String,
    trim: true,
    index: true,
  },
  description: {
    type: String,
    trim: true,
  },
};

const schema = new mongoose.Schema(schema_values);
BaseUtils.getSchemaIndex(Object.keys(schema_values)).forEach((key) => schema.index(key));

module.exports = mongoose.model('DeviceType', schema);
