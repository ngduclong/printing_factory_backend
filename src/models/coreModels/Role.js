const mongoose = require('mongoose');
const { BaseUtils } = require('@/models/utils/baseUtils');

const schema_values = {
  ...BaseUtils.getSchema(),

  name: { type: String, required: true },
  code: {
    type: String,
    required: true,
  },

  isShowFhubTv: { type: Boolean, default: false },
  isFhubTvEditer: { type: Boolean, default: false },

  isShowAutoTv: { type: Boolean, default: false },
  isClientEditer: { type: Boolean, default: false },
  isClientGroupEditer: { type: Boolean, default: false },
  isVideoEditer: { type: Boolean, default: false },

  centers: [{ type: mongoose.Schema.ObjectId, ref: 'Center' }],
  bookstores: [{ type: mongoose.Schema.ObjectId, ref: 'Bookstore' }],
};

const schema = new mongoose.Schema(schema_values);
BaseUtils.getSchemaIndex(Object.keys(schema_values)).forEach((key) => schema.index(key));

module.exports = mongoose.model('Role', schema);
