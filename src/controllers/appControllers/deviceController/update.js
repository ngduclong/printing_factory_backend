// const { migrate } = require('./migrate');
const { BaseService } = require('@/services/baseService');
const { DeviceService } = require('@/services/deviceService');
const { LogService } = require('@/services/logService');

const { Models } = require('@/models/utils/models');
const { Texts, Reponses } = require('@/helpers');
const { ACTION_LOG } = require('@/constants');

const update = async (Model, req, res) => {
  let { id, name, code, eui, description, type, enabled } = req.body;
  name = Texts.parser(name);
  code = Texts.parseOnlyNumber(code);
  eui = Texts.parser(eui);
  description = Texts.parser(description);
  enabled = enabled ? true : false;

  // check item
  if (await Models.isItemExist(Model, id, { code: code }))
    return res.status(403).json(Reponses.error('Item code already exist'));

  if (eui && (await Models.isItemExist(Model, id, { eui: eui })))
    return res.status(403).json(Reponses.error('Item eui already exist'));

  // get item
  const item = await Models.getItemById(Model, id);
  if (!item) return res.status(403).json(Reponses.error('Item not exist'));

  const updated = new Date();
  const body = {
    name: name,
    code: code,
    eui: eui,
    description: description,
    type: Models.parseObjectId(type),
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
    const oldResult = DeviceService.objectToString(item);
    if (oldResult != DeviceService.objectToString(result)) {
      LogService.log(Model.modelName, item._id, ACTION_LOG.Update, oldResult, req.user.id);
    }

    // return res.status(200).json(Reponses.success(migrate(result)));
    return res.status(200).json(Reponses.success(null));
  }

  return res.status(403).json(Reponses.error('Failed'));
};

module.exports = update;
