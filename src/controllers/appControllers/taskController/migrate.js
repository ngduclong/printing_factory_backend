const { TaskService } = require('@/services/taskService');

exports.migrate = (result, isFlowEnabledChild = false, isLimit = false) => {
  return TaskService.parse(result, isFlowEnabledChild, false, isLimit);
};
