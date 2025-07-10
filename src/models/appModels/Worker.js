const mongoose = require('mongoose');
const { BaseService } = require('@/services/baseService');

const schema_values = {
  ...BaseService.getSchema(),

  employee: { type: mongoose.Schema.ObjectId, ref: 'Employee', required: true },
  salaryVersion: { type: mongoose.Schema.ObjectId, ref: 'SalaryVersion', required: false },

  price: { type: mongoose.Schema.ObjectId, ref: 'Price', required: false },
  priceVersion: { type: mongoose.Schema.ObjectId, ref: 'PriceVersion', required: false },

  total: { type: Number, default: 0 },

  startDate: { type: Date, index: true },
  endDate: { type: Date, index: true },

  description: { type: String, trim: true },
};

const schema = new mongoose.Schema(schema_values);
BaseService.getSchemaIndex(Object.keys(schema_values)).forEach((key) => schema.index(key));

module.exports = mongoose.model('Worker', schema);
