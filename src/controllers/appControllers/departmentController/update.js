const { migrate } = require('./migrate');
const { BaseUtils } = require('@/models/utils/baseUtils');

const { Models } = require('@/models/utils/models');
const { Texts, Dates, Reponses } = require('@/helpers');

const update = async (Model, req, res) => {
  let { id, name, description, enabled } = req.body;
  name = Texts.parser(name);
  description = Texts.parser(description);
  enabled = enabled ? true : false;

  // check item
  if (await Models.isItemExist(Model, id, name, null, null))
    return res.status(403).json(Reponses.error('Item name already exist'));

  // get item
  const item = await Models.getItemById(Model, id);
  if (!item) return res.status(403).json(Reponses.error('Item not exist'));

  const updated = new Date();
  const keyword = Texts.join([name, description]);
  const body = {
    name: name,
    description: description,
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
    return res.status(200).json(Reponses.success(migrate(result)));
  }

  return res.status(403).json(Reponses.error('Failed'));
};

module.exports = update;
