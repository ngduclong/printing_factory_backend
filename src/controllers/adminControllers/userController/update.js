const { migrate } = require('./migrate');
const { BaseService } = require('@/services/baseService');
const { UserService } = require('@/services/userService');
const { LogService } = require('@/services/logService');

const mongoose = require('mongoose');
const RoleModel = mongoose.model('Role');

const { Models } = require('@/models/utils/models');
const { Texts, Validates, Reponses } = require('@/helpers');
const { ACTION_LOG } = require('@/constants');

const update = async (Model, req, res) => {
  let { id, username, email, name, department, password, isAdmin, enabled } = req.body;
  username = Texts.parser(username);
  email = Texts.parser(email);
  name = Texts.parser(name);
  department = Texts.parser(department);
  password = Texts.parser(password);
  isAdmin = isAdmin ? true : false;
  enabled = enabled ? true : false;

  const user = migrate(req.body);

  // validate
  if (email && !Validates.isEmail(email)) {
    return res.status(403).json(Reponses.error('Email invalid'));
  }

  // check item
  if (email && (await Model.findOne({ _id: { $ne: id }, email: email, removed: false })))
    return res.status(403).json(Reponses.error('Email already exist'));

  if (await Model.findOne({ _id: { $ne: id }, username: username, removed: false }))
    return res.status(403).json(Reponses.error('Username already exist'));

  // check role
  const roleIds = user.roles?.map((x) => x.id) || [];
  const rsRoleMsg = await Models.isExistIds(RoleModel, roleIds);
  if (rsRoleMsg) return res.status(403).json(Reponses.error(rsRoleMsg));

  // get item
  const item = await Models.getItemById(Model, id);
  if (!item) return res.status(403).json(Reponses.error('Item not exist'));

  // update Password
  if (password) {
    const rsMsg = await UserService.updatePassword(id, password);
    if (rsMsg) return res.status(403).json(Reponses.error(rsMsg));
  }

  const updated = new Date();
  const body = {
    username: username,
    email: email,
    name: name,
    isAdmin: isAdmin,
    roles: roleIds,
    department: Models.parseObjectId(department),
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
    const oldResult = UserService.objectToString(item);
    if (oldResult != UserService.objectToString(result))
      LogService.log(Model.modelName, item._id, ACTION_LOG.Update, oldResult, req.user.id);

    // return res.status(200).json(Reponses.success(migrate(result)));
    return res.status(200).json(Reponses.success(null));
  }

  return res.status(403).json(Reponses.error('Failed'));
};

module.exports = update;
