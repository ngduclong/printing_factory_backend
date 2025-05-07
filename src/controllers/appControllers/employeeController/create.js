const { migrate } = require('./migrate');
const { BaseUtils } = require('@/models/utils/baseUtils');

const { Models } = require('@/models/utils/models');
const { Texts, Dates, Reponses } = require('@/helpers');

const create = async (Model, req, res) => {
  let { uid, name, code, password, department, description, enabled } = req.body;
  uid = Texts.parseBSCode(uid);
  name = Texts.parser(name);
  code = Texts.parseBSCode(code);
  password = Texts.parseOnlyNumber(password);
  department = Texts.parser(department);
  description = Texts.parser(description);
  enabled = enabled ? true : false;

  // check uid
  if (await Models.isExistItem(Model, null, { uid: uid }))
    return res.status(403).json(Reponses.error('UID already exist'));

  // check code
  if (await Models.isExistItem(Model, null, { code: code }))
    return res.status(403).json(Reponses.error('Employee code already exist'));

  const created = new Date();
  const keyword = Texts.join([name, uid, code, password, description]);
  const body = {
    uid: uid,
    name: name,
    code: code,
    password: password,
    department: department,
    description: description,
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
    const item = await Models.getItemById(Model, result._id, BaseUtils.getPopulate());

    return res.status(200).json(Reponses.success(migrate(item)));
  }

  return res.status(403).json(Reponses.error('Failed'));
};

module.exports = create;
