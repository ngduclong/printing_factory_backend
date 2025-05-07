const { EmployeeUtils } = require('@/models/utils/employeeUtils');

exports.migrate = (result) => {
  return EmployeeUtils.parse(result);
};
