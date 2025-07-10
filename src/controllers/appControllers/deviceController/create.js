// const { migrate } = require('./migrate');
// const { BaseService } = require('@/services/baseService');

const { Models } = require('@/models/utils/models');
const { Texts, Reponses } = require('@/helpers');

const create = async (Model, req, res) => {
  let { name, code, eui, description, type, enabled } = req.body;
  name = Texts.parser(name);
  code = Texts.parseOnlyNumber(code);
  eui = Texts.parser(eui);
  description = Texts.parser(description);
  enabled = enabled ? true : false;

  // check item
  if (await Models.isItemExist(Model, null, { code: code }))
    return res.status(403).json(Reponses.error('Item code already exist'));

  if (eui && (await Models.isItemExist(Model, null, { eui: eui })))
    return res.status(403).json(Reponses.error('Item eui already exist'));

  const created = new Date();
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
