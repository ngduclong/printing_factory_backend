const { TaskItemService } = require('@/services/taskItemService');

exports.migrate = (result, isFlowEnabledChild = false, isLimit = false) => {
  return TaskItemService.parse(result, isFlowEnabledChild, false, isLimit);
};
