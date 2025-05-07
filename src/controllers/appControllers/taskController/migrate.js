const { TaskUtils } = require('@/models/utils/taskUtils');

exports.migrate = (result) => {
  return TaskUtils.parse(result);
};
