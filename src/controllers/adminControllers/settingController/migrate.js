const { SettingUtils } = require('@/models/utils/settingUtils');

exports.migrate = (result, isFlowEnabledChild = false) => {
  return SettingUtils.parse(result, isFlowEnabledChild);
};
