// const { migrate } = require('./migrate');
const { BaseService } = require('@/services/baseService');
const { DeviceTypeService } = require('@/services/deviceTypeService');
const { LogService } = require('@/services/logService');
// const { CounterService } = require('@/services/CounterService');

const { Models } = require('@/models/utils/models');
const { Texts, Reponses } = require('@/helpers');
const { ACTION_LOG } = require('@/constants');

const update = async (Model, req, res) => {
  let { id, name, description, enabled } = req.body;
  name = Texts.parser(name);
  description = Texts.parser(description);
  enabled = enabled ? true : false;

  // check item
  if (await Models.isItemExist(Model, id, { name: name }))
    return res.status(403).json(Reponses.error('Item name already exist'));

  // get item
  const item = await Models.getItemById(Model, id);
  if (!item) return res.status(403).json(Reponses.error('Item not exist'));

  const updated = new Date();
  // const keyword = Texts.join([name, code, description]);
  const body = {
    name: name,
    // code: await CounterService.getSequenceValue(Model.modelName),
    description: description,
    enabled: enabled,
    updated: updated,
    updatedBy: req.user.id,
    // keywordShort: keyword,
    // keyword: Texts.join([Dates.format(item.created, true), Dates.format(updated, true), keyword]),
  };

  const result = await Model.findOneAndUpdate({ _id: id, removed: false }, body, {
    new: true, // return the new result instead of the old one
    runValidators: true,
  })
    .populate(BaseService.getPopulate())
    .exec();

  if (result) {
    const oldResult = DeviceTypeService.objectToString(item);
    if (oldResult != DeviceTypeService.objectToString(result))
      LogService.log(Model.modelName, item._id, ACTION_LOG.Update, oldResult, req.user.id);

    // return res.status(200).json(Reponses.success(migrate(result)));
    return res.status(200).json(Reponses.success(null));
  }

  return res.status(403).json(Reponses.error('Failed'));
};

module.exports = update;
