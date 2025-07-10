const mongoose = require('mongoose');
const { BaseService } = require('@/services/baseService');

const schema_values = {
  ...BaseService.getSchema(),

  uid: { type: String, required: true, unique: true, index: true },
  name: { type: String, required: true },
  code: { type: String, index: true },
  password: { type: String, index: true },
  description: { type: String, trim: true },
  salaryCoefficient: { type: Number, index: true },
  basicSalary: { type: Number, index: true },
  timeSalary: { type: Number, index: true },

  salaryVersion: { type: mongoose.Schema.ObjectId, ref: 'SalaryVersion' },

  department: { type: mongoose.Schema.ObjectId, ref: 'Department' },
};

const schema = new mongoose.Schema(schema_values);
BaseService.getSchemaIndex(Object.keys(schema_values)).forEach((key) => schema.index(key));

module.exports = mongoose.model('Employee', schema);
