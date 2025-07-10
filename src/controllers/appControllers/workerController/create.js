// const { migrate } = require('./migrate');
// const { BaseService } = require('@/services/baseService');

const { Models } = require('@/models/utils/models');
const { Texts, Reponses } = require('@/helpers');

const create = async (Model, req, res) => {
  let { counting, device, enabled } = req.body;
  counter = Texts.parseInt(counter);
  counting = Texts.parseInt(counting);
  device = Texts.parser(device);
  enabled = enabled ? true : false;

  if (typeof device != 'string') device = device?.id;

  // check item
  if (await Models.isItemExist(Model, null, { code: code }))
    return res.status(403).json(Reponses.error('Item code already exist'));

  const created = new Date();
  const body = {
    counter: counter,
    counting: counting,
    device: device,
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
