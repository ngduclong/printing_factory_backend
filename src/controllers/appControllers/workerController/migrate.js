const { WorkerService } = require('@/services/workerService');

exports.migrate = (result, isFlowEnabledChild = false, isLimit = false) => {
  return WorkerService.parse(result, isFlowEnabledChild, false, isLimit);
};
