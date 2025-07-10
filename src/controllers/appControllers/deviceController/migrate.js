const { DeviceService } = require('@/services/deviceService');

exports.migrate = (result, isFlowEnabledChild = false, isLimit = false) => {
  return DeviceService.parse(result, isFlowEnabledChild, false, isLimit);
};
