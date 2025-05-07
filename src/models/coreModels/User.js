const mongoose = require('mongoose');
const { BaseUtils } = require('@/models/utils/baseUtils');

const schema_values = {
  ...BaseUtils.getSchema(),

  email: {
    type: String,
    lowercase: true,
    trim: true,
    required: true,
  },
  name: { type: String },
  photo: {
    type: String,
    trim: true,
  },

  userId: { type: String, required: false },
  roles: [{ type: mongoose.Schema.ObjectId, ref: 'Role' }],

  isAdmin: {
    type: Boolean,
    default: false,
  },
};

const schema = new mongoose.Schema(schema_values);
BaseUtils.getSchemaIndex(Object.keys(schema_values)).forEach((key) => schema.index(key));

module.exports = mongoose.model('User', schema);
