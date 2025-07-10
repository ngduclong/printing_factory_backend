const { migrate } = require('./migrate');
const { BaseService } = require('@/services/baseService');
const { SettingService } = require('@/services/settingService');
const { LogService } = require('@/services/logService');

const { Models } = require('@/models/utils/models');
const { Texts, Dates, Files, Reponses } = require('@/helpers');
const { ACTION_LOG } = require('@/constants');

const update = async (Model, req, res) => {
  let { id, settingKey, valueType, settingValue, file, enabled } = req.body;
  settingKey = Texts.parseBSCode(settingKey);
  valueType = Texts.parser(valueType);
  settingValue = Texts.parser(settingValue);
  enabled = enabled ? true : false;

  // check item
  if (await Models.isItemExist(Model, id, { settingKey: settingKey }))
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
    .populate(BaseService.getPopulate())
    .exec();

  if (result) {
    const oldResult = SettingService.objectToString(item);
    if (oldResult != SettingService.objectToString(result))
      LogService.log(Model.modelName, item._id, ACTION_LOG.Update, oldResult, req.user.id);

    // return res.status(200).json(Reponses.success(migrate(result)));
    return res.status(200).json(Reponses.success(null));
  }

  return res.status(403).json(Reponses.error('Failed'));
};

module.exports = update;
