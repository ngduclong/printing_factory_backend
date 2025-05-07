const { DeviceTypeUtils } = require('@/models/utils/deviceTypeUtils');

exports.migrate = (result) => {
  return DeviceTypeUtils.parse(result);
};
