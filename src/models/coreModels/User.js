const mongoose = require('mongoose');
const { BaseService } = require('@/services/baseService');

const schema_values = {
  ...BaseService.getSchema(),

  username: {
    type: String,
    trim: true,
    required: true,
  },
  email: {
    type: String,
    lowercase: true,
    trim: true,
    required: false,
  },
  name: { type: String },
  photo: {
    type: String,
    trim: true,
  },

  userId: { type: String, required: false },
  roles: [{ type: mongoose.Schema.ObjectId, ref: 'Role' }],
  department: { type: mongoose.Schema.ObjectId, ref: 'Department' },

  isAdmin: {
    type: Boolean,
    default: false,
  },
};

const schema = new mongoose.Schema(schema_values);
BaseService.getSchemaIndex(Object.keys(schema_values)).forEach((key) => schema.index(key));

module.exports = mongoose.model('User', schema);
