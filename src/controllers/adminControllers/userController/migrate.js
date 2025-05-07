const { BaseUtils } = require('@/models/utils/baseUtils');

exports.migrate = (result, isFlowEnabledChild = false) => {
  return BaseUtils.parseUser(result, isFlowEnabledChild);
};
