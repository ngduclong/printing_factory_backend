const { migrate } = require('./migrate');
const { BaseUtils } = require('@/models/utils/baseUtils');

const mongoose = require('mongoose');
const RoleModel = mongoose.model('Role');

const { Models } = require('@/models/utils/models');
const { Texts, Dates, Reponses } = require('@/helpers');
const { UserUtils } = require('@/models/utils/userUtils');

const create = async (Model, req, res) => {
  let { email, name, password, isAdmin, enabled } = req.body;
  email = Texts.parser(email);
  name = Texts.parser(name);
  password = Texts.parsePassword(password);
  isAdmin = isAdmin ? true : false;
  enabled = enabled ? true : false;
  const user = Models.parseUser(req.body);

  const rsMsg = await UserUtils.validatePassword(password);
  if (rsMsg) return res.status(403).json(Reponses.error(rsMsg));

  // check item
  if (await Model.findOne({ email: email, removed: false }))
    return res.status(403).json(Reponses.error('User already exist'));

  // check role
  const roleIds = user.roles.map((x) => x.id);
  const rsRoleMsg = await Models.isExistIds(RoleModel, roleIds);
  if (rsRoleMsg) return res.status(403).json(Reponses.error(rsRoleMsg));

  const created = new Date();
  const keyword = Texts.join([email, name]);
  const body = {
    email: email,
    name: name,
    isAdmin: isAdmin,
    roles: roleIds,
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
    await UserUtils.createPassword(result._id, password);

    const item = await Models.getItemById(Model, result._id, BaseUtils.getPopulate());

    return res.status(200).json(Reponses.success(migrate(item)));
  }

  return res.status(403).json(Reponses.error('Failed'));
};

module.exports = create;
