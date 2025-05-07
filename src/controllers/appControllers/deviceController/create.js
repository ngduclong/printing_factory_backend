const { migrate } = require('./migrate');
const { BaseUtils } = require('@/models/utils/baseUtils');

const { Models } = require('@/models/utils/models');
const { Texts, Dates, Reponses } = require('@/helpers');

const create = async (Model, req, res) => {
  let { name, code, eui, description, type, enabled } = req.body;
  name = Texts.parser(name);
  code = Texts.parseCode(code);
  eui = Texts.parser(eui);
  description = Texts.parser(description);
  enabled = enabled ? true : false;

  // check item
  if (await Models.isItemExist(Model, null, null, code))
    return res.status(403).json(Reponses.error('Item code already exist'));

  const created = new Date();
  const keyword = Texts.join([name, code, eui, description]);
  const body = {
    name: name,
    code: code,
    eui: eui,
    description: description,
    type: Models.parseObjectId(type),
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
    const item = await Models.getItemById(Model, result._id, BaseUtils.getPopulate());

    return res.status(200).json(Reponses.success(migrate(item)));
  }

  return res.status(403).json(Reponses.error('Failed'));
};

module.exports = create;
