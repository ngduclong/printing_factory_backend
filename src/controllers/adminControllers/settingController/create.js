const { migrate } = require('./migrate');
const { BaseUtils } = require('@/models/utils/baseUtils');

const { Models } = require('@/models/utils/models');
const { LogUtils } = require('@/models/utils/logUtils');
const { Texts, Dates, Reponses } = require('@/helpers');

const create = async (Model, req, res) => {
  let { settingKey, valueType, settingValue, file, enabled } = req.body;
  settingKey = Texts.parseBSCode(settingKey);
  valueType = Texts.parser(valueType);
  settingValue = Texts.parser(settingValue);
  enabled = enabled ? true : false;

  // check item
  if (await Models.isSettingKeyExist(Model, null, settingKey))
    return res.status(403).json(Reponses.error('Item code already exist'));

  // reset value
  if (valueType == 'File') {
    settingValue = file ?? '';
  }

  const created = new Date();
  const keyword = Texts.join([settingKey, valueType, settingValue]);
  const body = {
    settingKey: settingKey,
    settingCategory: 'default',
    valueType: valueType,
    settingValue: settingValue,
    enabled: enabled,
    created: created,
    updated: created,
    createdBy: req.user.id,
    updatedBy: req.user.id,
    keywordShort: keyword,
    keyword: Texts.join([Dates.format(created, true), keyword]),
  };

  const result = await new Model({
    ...body,
  }).save();

  if (result) {
    LogUtils.addLog(
      [result._id],
      Model.modelName,
      `create_${Model.modelName}`,
      Models.parseLogDetail(Model.modelName, result),
      req.user.id
    );
    const item = await Models.getItemById(Model, result._id, BaseUtils.getPopulate());

    return res.status(200).json(Reponses.success(migrate(item)));
  }

  return res.status(403).json(Reponses.error('Failed'));
};

module.exports = create;
