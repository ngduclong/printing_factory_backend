const { migrate } = require('./migrate');
const { BaseUtils } = require('@/models/utils/baseUtils');

const { Models } = require('@/models/utils/models');
const { LogUtils } = require('@/models/utils/logUtils');
const { Texts, Dates, Files, Reponses } = require('@/helpers');

const update = async (Model, req, res) => {
  let { id, settingKey, valueType, settingValue, file, enabled } = req.body;
  settingKey = Texts.parseBSCode(settingKey);
  valueType = Texts.parser(valueType);
  settingValue = Texts.parser(settingValue);
  enabled = enabled ? true : false;

  // check item
  if (await Models.isSettingKeyExist(Model, id, settingKey))
    return res.status(403).json(Reponses.error('Key already exist'));

  // get item
  const item = migrate(await Models.getItemById(Model, id));
  if (!item) return res.status(403).json(Reponses.error('Item not exist'));

  // reset value
  if (valueType == 'File') {
    if (typeof file != 'undefined') settingValue = file;
    else if (item.settingValue != settingValue) settingValue = '';
  }

  if (item.valueType == 'File' && item.settingValue != settingValue) {
    Files.remove(item.settingValue);
  }

  const updated = new Date();
  const keyword = Texts.join([settingKey, valueType, settingValue]);
  const body = {
    settingKey: settingKey,
    valueType: valueType,
    settingValue: settingValue,
    enabled: enabled,
    updated: updated,
    updatedBy: req.user.id,
    keywordShort: keyword,
    keyword: Texts.join([Dates.format(item.created, true), Dates.format(updated, true), keyword]),
  };

  const result = await Model.findOneAndUpdate({ _id: id, removed: false }, body, {
    new: true, // return the new result instead of the old one
    runValidators: true,
  })
    .populate(BaseUtils.getPopulate())
    .exec();

  if (result) {
    const logDetail = LogUtils.parseLogDetail(Model.modelName, result);
    if (LogUtils.parseLogDetail(Model.modelName, item) != logDetail) {
      LogUtils.addLog(
        [result._id],
        Model.modelName,
        `update_${Model.modelName}`,
        logDetail,
        req.user.id
      );
    }
    return res.status(200).json(Reponses.success(migrate(result)));
  }

  return res.status(403).json(Reponses.error('Failed'));
};

module.exports = update;
