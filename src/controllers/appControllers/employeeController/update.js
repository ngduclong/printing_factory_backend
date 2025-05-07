const { migrate } = require('./migrate');
const { BaseUtils } = require('@/models/utils/baseUtils');

const { Models } = require('@/models/utils/models');
const { Texts, Dates, Reponses } = require('@/helpers');

const update = async (Model, req, res) => {
  let { id, uid, name, code, password, department, description, enabled } = req.body;
  uid = Texts.parseBSCode(uid);
  name = Texts.parser(name);
  code = Texts.parseBSCode(code);
  password = Texts.parseOnlyNumber(password);
  department = Texts.parser(department);
  description = Texts.parser(description);
  enabled = enabled ? true : false;

  // check uid
  if (await Models.isExistItem(Model, id, { uid: uid }))
    return res.status(403).json(Reponses.error('UID already exist'));

  // check code
  if (await Models.isExistItem(Model, id, { code: code }))
    return res.status(403).json(Reponses.error('Employee code already exist'));

  // get item
  const item = await Models.getItemById(Model, id);
  if (!item) return res.status(403).json(Reponses.error('Item not exist'));

  const updated = new Date();
  const keyword = Texts.join([name, uid, code, password, description]);
  const body = {
    uid: uid,
    name: name,
    code: code,
    password: password,
    department: department,
    description: description,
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

  if (result) {
    return res.status(200).json(Reponses.success(migrate(result)));
  }

  return res.status(403).json(Reponses.error('Failed'));
};

module.exports = update;
