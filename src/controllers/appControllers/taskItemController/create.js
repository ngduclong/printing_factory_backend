const { migrate } = require('./migrate');
const { BaseUtils } = require('@/models/utils/baseUtils');

const { Models } = require('@/models/utils/models');
const { Texts, Dates, Reponses } = require('@/helpers');

const create = async (Model, req, res) => {
  let { startDate, completedDate, description, device, workers, enabled } = req.body;
  description = Texts.parser(description);
  enabled = enabled ? true : false;

  if (typeof startDate !== 'undefined') startDate = Dates.parse(startDate, false, false);
  if (typeof completedDate !== 'undefined')
    completedDate = Dates.parse(completedDate, false, false);

  if (typeof device != 'string') device = device?.id;

  // const taskItem = migrate(req.body);

  // check item
  if (await Models.isItemExist(Model, null, null, code))
    return res.status(403).json(Reponses.error('Item code already exist'));

  const created = new Date();
  const keyword = Texts.join([description]);
  const body = {
    startDate: startDate,
    completedDate: completedDate,
    description: description,
    enabled: enabled,
    created: created,
    updated: created,
    createdBy: req.user.id,
    updatedBy: req.user.id,
    keywordShort: keyword,
    keyword: Texts.join([
      Dates.format(created, true),
      Dates.format(startDate, true),
      Dates.format(completedDate, true),
      keyword,
    ]),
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
