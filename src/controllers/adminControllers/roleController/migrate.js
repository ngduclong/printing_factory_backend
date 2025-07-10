const { RoleService } = require('@/services/roleService');

exports.migrate = (result, isFlowEnabledChild = false, isLimit = false) => {
  return RoleService.parse(result, isFlowEnabledChild, false, isLimit);
};
