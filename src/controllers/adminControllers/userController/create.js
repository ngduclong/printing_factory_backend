// const { migrate } = require('./migrate');
const { BaseService } = require('@/services/baseService');

const mongoose = require('mongoose');
const RoleModel = mongoose.model('Role');

const { Models } = require('@/models/utils/models');
const { Texts, Reponses } = require('@/helpers');
const { UserService } = require('@/services/userService');

const create = async (Model, req, res) => {
  let { username, email, name, password, department, isAdmin, enabled } = req.body;
  username = Texts.parser(username);
  email = Texts.parser(email);
  name = Texts.parser(name);
  department = Texts.parser(department);
  password = Texts.parser(password);
  isAdmin = isAdmin ? true : false;
  enabled = enabled ? true : false;
  const user = BaseService.parseUser(req.body);

  const rsMsg = UserService.validatePassword(password);
  if (rsMsg) return res.status(403).json(Reponses.error(rsMsg));

  // check item
  if (await Model.findOne({ username: username, removed: false }))
    return res.status(403).json(Reponses.error('Username already exist'));

  if (email && (await Model.findOne({ email: email, removed: false })))
    return res.status(403).json(Reponses.error('Email already exist'));

  // check role
  const roleIds = user.roles?.map((x) => x.id) || [];
  const rsRoleMsg = await Models.isExistIds(RoleModel, roleIds);
  if (rsRoleMsg) return res.status(403).json(Reponses.error(rsRoleMsg));

  const created = new Date();
  // const keyword = Texts.join([email, name]);
  const body = {
    username: username,
    email: email,
    name: name,
    isAdmin: isAdmin,
    roles: roleIds,
    department: Models.parseObjectId(department),
    enabled: enabled,
    created: created,
    updated: created,
    createdBy: req.user.id,
    updatedBy: req.user.id,
    // keywordShort: keyword,
    // keyword: Texts.join([Dates.format(created, true), keyword]),
  };

  const result = await new Model({
    ...body,
  }).save();

  if (result) {
    await UserService.createPassword(result._id, password);

    // const item = await Models.getItemById(Model, result._id, BaseService.getPopulate());
    // return res.status(200).json(Reponses.success(migrate(item)));
    return res.status(200).json(Reponses.success(null));
  }

  return res.status(403).json(Reponses.error('Failed'));
};

module.exports = create;
