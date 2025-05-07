const { WorkerUtils } = require('@/models/utils/workerUtils');

exports.migrate = (result) => {
  return WorkerUtils.parse(result);
};
