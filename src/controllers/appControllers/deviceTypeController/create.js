// const { migrate } = require('./migrate');
// const { BaseService } = require('@/services/baseService');
const { CounterService } = require('@/services/CounterService');

const { Models } = require('@/models/utils/models');
const { Texts, Reponses } = require('@/helpers');

const create = async (Model, req, res) => {
  let { name, code, description, enabled } = req.body;
  name = Texts.parser(name);
  description = Texts.parser(description);
  enabled = enabled ? true : false;

  // check item
  if (await Models.isItemExist(Model, null, { name: name }))
    return res.status(403).json(Reponses.error('Item name already exist'));

  const created = new Date();
  const body = {
    name: name,
    code: await CounterService.getSequenceValue(Model.modelName),
    description: description,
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
