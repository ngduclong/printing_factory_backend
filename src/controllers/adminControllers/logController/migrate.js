const { LogUtils } = require('@/models/utils/logUtils');

exports.migrate = (result, isFlowEnabledChild = false) => {
  return LogUtils.parse(result, isFlowEnabledChild);
};
