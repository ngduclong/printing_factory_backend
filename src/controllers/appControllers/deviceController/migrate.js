const { DeviceUtils } = require('@/models/utils/deviceUtils');

exports.migrate = (result, isFlowEnabledChild = false) => {
  return DeviceUtils.parse(result, isFlowEnabledChild);
};
