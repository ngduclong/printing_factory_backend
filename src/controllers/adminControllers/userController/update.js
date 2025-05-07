const { migrate } = require('./migrate');
const { BaseUtils } = require('@/models/utils/baseUtils');

const mongoose = require('mongoose');
const RoleModel = mongoose.model('Role');

const { Models } = require('@/models/utils/models');
const { Texts, Dates, Validates, Reponses } = require('@/helpers');
const { UserUtils } = require('@/models/utils/userUtils');

const update = async (Model, req, res) => {
  let { id, email, name, password, isAdmin, enabled } = req.body;
  email = Texts.parser(email);
  name = Texts.parser(name);
  password = Texts.parsePassword(password);
  isAdmin = isAdmin ? true : false;
  enabled = enabled ? true : false;

  const user = migrate(req.body);

  // validate
  if (!Validates.isEmail(email)) {
    return res.status(403).json(Reponses.error('Email invalid'));
  }

  // check item
  if (await Model.findOne({ _id: { $ne: id }, email: email, removed: false }))
    return res.status(403).json(Reponses.error('Username already exist'));

  // check role
  const roleIds = user.roles.map((x) => x.id);
  const rsRoleMsg = await Models.isExistIds(RoleModel, roleIds);
  if (rsRoleMsg) return res.status(403).json(Reponses.error(rsRoleMsg));

  // get item
  const item = await Models.getItemById(Model, id);
  if (!item) return res.status(403).json(Reponses.error('Item not exist'));

  // update Password
  if (password) {
    const rsMsg = await UserUtils.updatePassword(id, password);
    if (rsMsg) return res.status(403).json(Reponses.error(rsMsg));
  }

  const updated = new Date();
  const keyword = Texts.join([email, name]);
  const body = {
    email: email,
    name: name,
    isAdmin: isAdmin,
    roles: roleIds,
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

  if (result) return res.status(200).json(Reponses.success(migrate(result)));

  return res.status(403).json(Reponses.error('Failed'));
};

module.exports = update;
