// const { migrate } = require('./migrate');
const { BaseService } = require('@/services/baseService');
const { TaskItemService } = require('@/services/taskItemService');
const { LogService } = require('@/services/logService');

const { Models } = require('@/models/utils/models');
const { Texts, Reponses } = require('@/helpers');
const { ACTION_LOG } = require('@/constants');

const update = async (Model, req, res) => {
  let { counter, counting, device, enabled } = req.body;
  counter = Texts.parseInt(counter);
  counting = Texts.parseInt(counting);
  device = Texts.parser(device);
  enabled = enabled ? true : false;

  if (typeof device != 'string') device = device?.id;

  // check item
  if (await Models.isItemExist(Model, id, { code: code }))
    return res.status(403).json(Reponses.error('Item code already exist'));

  // get item
  const item = await Models.getItemById(Model, id);
  if (!item) return res.status(403).json(Reponses.error('Item not exist'));

  const updated = new Date();
  const body = {
    counter: counter,
    counting: counting,
    device: device,
    enabled: enabled,
    updated: updated,
    updatedBy: req.user.id,
  };

  const result = await Model.findOneAndUpdate({ _id: id, removed: false }, body, {
    new: true, // return the new result instead of the old one
    runValidators: true,
  })
    .populate(BaseService.getPopulate())
    .exec();

  if (result) {
    const oldResult = TaskItemService.objectToString(item);
    if (oldResult != TaskItemService.objectToString(result))
      LogService.log(Model.modelName, item._id, ACTION_LOG.Update, oldResult, req.user.id);

    // return res.status(200).json(Reponses.success(migrate(result)));
    return res.status(200).json(Reponses.success(null));
  }

  return res.status(403).json(Reponses.error('Failed'));
};

module.exports = update;
