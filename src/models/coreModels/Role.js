const mongoose = require('mongoose');
const { BaseService } = require('@/services/baseService');

const schema_values = {
  ...BaseService.getSchema(),

  name: { type: String, required: true },

  taskRoles: [{ type: String }],
  deviceTypeRoles: [{ type: String }],
  deviceRoles: [{ type: String }],
  departmentRoles: [{ type: String }],
  employeeRoles: [{ type: String }],
  reportRoles: [{ type: String }],
  priceRoles: [{ type: String }],
  userRoles: [{ type: String }],
  roleRoles: [{ type: String }],
  settingRoles: [{ type: String }],
  logRoles: [{ type: String }],
};

const schema = new mongoose.Schema(schema_values);
BaseService.getSchemaIndex(Object.keys(schema_values)).forEach((key) => schema.index(key));

module.exports = mongoose.model('Role', schema);
