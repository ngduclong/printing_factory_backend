// const { migrate } = require('./migrate');
// const { BaseService } = require('@/services/baseService');

const { Models } = require('@/models/utils/models');
// const { LogService } = require('@/services/logService');
const { Texts, Dates, Reponses } = require('@/helpers');

const create = async (Model, req, res) => {
  let { settingKey, valueType, settingValue, file, enabled } = req.body;
  settingKey = Texts.parseBSCode(settingKey);
  valueType = Texts.parser(valueType);
  settingValue = Texts.parser(settingValue);
  enabled = enabled ? true : false;

  // check item
  if (await Models.isItemExist(Model, null, { settingKey: settingKey }))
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
    // const item = await Models.getItemById(Model, result._id, BaseService.getPopulate());
    // return res.status(200).json(Reponses.success(migrate(item)));
    return res.status(200).json(Reponses.success(null));
  }

  return res.status(403).json(Reponses.error('Failed'));
};

module.exports = create;
