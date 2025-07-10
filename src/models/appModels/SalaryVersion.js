const mongoose = require('mongoose');
const { BaseService } = require('@/services/baseService');

const schema_values = {
  ...BaseService.getSchema(['removed', 'created']),

  salaryCoefficient: { type: Number, index: true },
  basicSalary: { type: Number, index: true },
  timeSalary: { type: Number, index: true },
  isUsed: { type: Boolean, default: false, index: true },

  parent: { type: mongoose.Schema.ObjectId },
};

const schema = new mongoose.Schema(schema_values);
BaseService.getSchemaIndex(Object.keys(schema_values)).forEach((key) => schema.index(key));

module.exports = mongoose.model('SalaryVersion', schema);
