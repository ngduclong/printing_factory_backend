const { EmployeeService } = require('@/services/employeeService');

exports.migrate = (result, isFlowEnabledChild = false, isLimit = false) => {
  return EmployeeService.parse(result, isFlowEnabledChild, false, isLimit);
};
