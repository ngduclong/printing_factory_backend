const { DepartmentService } = require('@/services/departmentService');

exports.migrate = (result, isFlowEnabledChild = false, isLimit = false) => {
  return DepartmentService.parse(result, isFlowEnabledChild, false, isLimit);
};
