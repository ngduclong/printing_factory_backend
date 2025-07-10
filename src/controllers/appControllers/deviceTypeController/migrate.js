const { DeviceTypeService } = require('@/services/deviceTypeService');

exports.migrate = (result, isFlowEnabledChild = false, isLimit = false) => {
  return DeviceTypeService.parse(result, isFlowEnabledChild, false, isLimit);
};
