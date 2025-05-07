const { TaskItemUtils } = require('@/models/utils/taskItemUtils');

exports.migrate = (result) => {
  return TaskItemUtils.parse(result);
};
