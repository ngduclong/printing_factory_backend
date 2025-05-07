const { DepartmentUtils } = require('@/models/utils/departmentUtils');

exports.migrate = (result) => {
  return DepartmentUtils.parse(result);
};
