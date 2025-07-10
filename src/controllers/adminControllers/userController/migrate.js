const { UserService } = require('@/services/userService');

exports.migrate = (result, isFlowEnabledChild = false, isLimit = false) => {
  return UserService.parse(result, isFlowEnabledChild, false, isLimit);
};
