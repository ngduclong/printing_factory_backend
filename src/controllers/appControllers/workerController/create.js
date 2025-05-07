const { migrate } = require('./migrate');
const { BaseUtils } = require('@/models/utils/baseUtils');

const { Models } = require('@/models/utils/models');
const { Texts, Dates, Reponses } = require('@/helpers');

const create = async (Model, req, res) => {
  let { employee, counting, device, enabled } = req.body;
  counter = Texts.parseInt(counter);
  counting = Texts.parseInt(counting);
  device = Texts.parser(device);
  enabled = enabled ? true : false;

  if (typeof device != 'string') device = device?.id;

  // check item
  if (await Models.isItemExist(Model, null, null, code))
    return res.status(403).json(Reponses.error('Item code already exist'));

  const created = new Date();
  const keyword = ''; //Texts.join([counter, counting]);
  const body = {
    counter: counter,
    counting: counting,
    device: device,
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
