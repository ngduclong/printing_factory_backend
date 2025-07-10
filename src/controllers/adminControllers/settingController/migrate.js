const { SettingService } = require('@/services/settingService');

exports.migrate = (result, isFlowEnabledChild = false, isLimit = false) => {
  return SettingService.parse(result, isFlowEnabledChild, false, isLimit);
};
