const mongoose = require('mongoose');
const { BaseService } = require('@/services/baseService');

const schema_values = {
  ...BaseService.getSchema(['removed', 'enabled', 'created', 'updated']),

  emailKey: {
    type: String,
    lowercase: true,
    required: true,
  },
  emailName: {
    type: String,
    required: true,
  },
  emailVariables: {
    type: Array,
  },
  emailBody: {
    type: String,
    required: true,
  },
  emailSubject: {
    type: String,
    required: true,
  },
  language: {
    type: String,
    default: 'us_en',
  },
};

const schema = new mongoose.Schema(schema_values);
BaseService.getSchemaIndex(Object.keys(schema_values)).forEach((key) => schema.index(key));

module.exports = mongoose.model('Email', schema);
