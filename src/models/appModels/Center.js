const mongoose = require('mongoose');
const { BaseService } = require('@/services/baseService');

const schema = new mongoose.Schema({
  ...BaseService.getSchema(),

  name: {
    type: String,
    required: true,
  },
  code: {
    type: String,
    required: true,
  },
});

module.exports = mongoose.model('Center', schema);
