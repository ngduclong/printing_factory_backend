const { LogService } = require('@/services/logService');

exports.migrate = (result, isFlowEnabledChild = false, isLimit = false) => {
  return LogService.parse(result, isFlowEnabledChild, false, isLimit);
};
