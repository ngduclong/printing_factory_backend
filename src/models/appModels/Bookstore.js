const mongoose = require('mongoose');
const { BaseUtils } = require('@/models/utils/baseUtils');

const schema = new mongoose.Schema({
  ...BaseUtils.getSchema(),

  name: {
    type: String,
    required: true,
  },
  code: {
    type: String,
    required: true,
  },
  center: { type: mongoose.Schema.ObjectId, ref: 'Center' },
});

module.exports = mongoose.model('Bookstore', schema);
