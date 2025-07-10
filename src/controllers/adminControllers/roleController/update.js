// const { migrate } = require('./migrate');
const { BaseService } = require('@/services/baseService');
const { RoleService } = require('@/services/roleService');
const { LogService } = require('@/services/logService');

const { Texts, Reponses } = require('@/helpers');
const { Models } = require('@/models/utils/models');
const { ACTION_LOG } = require('@/constants');

const update = async (Model, req, res) => {
  let {
    id,
    name,
    taskRoles,
    deviceTypeRoles,
    deviceRoles,
    departmentRoles,
    employeeRoles,
    reportRoles,
    priceRoles,
    roleRoles,
    userRoles,
    settingRoles,
    logRoles,
    enabled,
  } = req.body;
  name = Texts.parser(name);
  enabled = enabled ? true : false;

  // check item
  if (await Models.isItemExist(Model, id, { name: name }))
    return res.status(403).json(Reponses.error('Item name already exist'));

  // get item
  const item = await Models.getItemById(Model, id);
  if (!item) return res.status(403).json(Reponses.error('Item not exist'));

  const updated = new Date();
  const body = {
    name: name,
    taskRoles: taskRoles,
    deviceTypeRoles: deviceTypeRoles,
    deviceRoles: deviceRoles,
    departmentRoles: departmentRoles,
    employeeRoles: employeeRoles,
    reportRoles: reportRoles,
    priceRoles: priceRoles,
    roleRoles: roleRoles,
    userRoles: userRoles,
    settingRoles: settingRoles,
    logRoles: logRoles,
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
    const oldResult = RoleService.objectToString(item);
    if (oldResult != RoleService.objectToString(result))
      LogService.log(Model.modelName, item._id, ACTION_LOG.Update, oldResult, req.user.id);

    // return res.status(200).json(Reponses.success(migrate(result)));
    return res.status(200).json(Reponses.success(null));
  }

  return res.status(403).json(Reponses.error('Failed'));
};

module.exports = update;
