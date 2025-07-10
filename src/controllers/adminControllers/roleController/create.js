// const { migrate } = require('./migrate');
// const { BaseService } = require('@/services/baseService');

const { Models } = require('@/models/utils/models');
const { Texts, Reponses } = require('@/helpers');

const create = async (Model, req, res) => {
  let {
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
  if (await Models.isItemExist(Model, null, { name: name }))
    return res.status(403).json(Reponses.error('Item name already exist'));

  const created = new Date();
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
