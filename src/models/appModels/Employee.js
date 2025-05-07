const mongoose = require('mongoose');
const { BaseUtils } = require('@/models/utils/baseUtils');

const schema_values = {
  ...BaseUtils.getSchema(),

  uid: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },
  name: {
    type: String,
    required: true,
  },
  code: {
    type: String,
    index: true,
  },
  password: {
    type: String,
    index: true,
  },
  description: {
    type: String,
    trim: true,
  },

  department: {
    type: mongoose.Schema.ObjectId,
    ref: 'Department',
  },
};

const schema = new mongoose.Schema(schema_values);
BaseUtils.getSchemaIndex(Object.keys(schema_values)).forEach((key) => schema.index(key));

module.exports = mongoose.model('Employee', schema);
