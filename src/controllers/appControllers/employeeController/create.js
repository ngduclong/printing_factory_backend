// const { migrate } = require('./migrate');
// const { BaseService } = require('@/services/baseService');
const { SalaryVersionService } = require('@/services/salaryVersionService');

const { Models } = require('@/models/utils/models');
const { Texts, Reponses } = require('@/helpers');

const create = async (Model, req, res) => {
  let {
    uid,
    name,
    code,
    password,
    salaryCoefficient,
    basicSalary,
    timeSalary,
    department,
    description,
    enabled,
  } = req.body;
  uid = Texts.parseBSCode(uid);
  name = Texts.parser(name);
  code = Texts.parseBSCode(code);
  password = Texts.parseOnlyNumber(password);
  salaryCoefficient = Texts.parseFloat(salaryCoefficient, null);
  basicSalary = Texts.parseInt(basicSalary, null);
  timeSalary = Texts.parseInt(timeSalary, null);
  department = Texts.parser(department);
  description = Texts.parser(description);
  enabled = enabled ? true : false;

  // check uid
  if (await Models.isItemExist(Model, null, { uid: uid }))
    return res.status(403).json(Reponses.error('UID already exist'));

  // check code
  if (await Models.isItemExist(Model, null, { code: code }))
    return res.status(403).json(Reponses.error('Employee code already exist'));

  const created = new Date();
  // const keyword = Texts.join([name, uid, code, password, description]);
  const body = {
    uid: uid,
    name: name,
    code: code,
    salaryCoefficient: salaryCoefficient,
    basicSalary: basicSalary,
    timeSalary: timeSalary,
    password: password,
    department: Models.parseObjectId(department),
    description: description,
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
    const versionId = await SalaryVersionService.setVersion(
      result.salaryVersion,
      result._id,
      salaryCoefficient,
      basicSalary,
      timeSalary
    );
    if (result.salaryVersion != versionId) {
      result.salaryVersion = versionId;
      result.save();
    }

    // const item = await Models.getItemById(Model, result._id, BaseService.getPopulate());
    // return res.status(200).json(Reponses.success(migrate(item)));
    return res.status(200).json(Reponses.success(null));
  }

  return res.status(403).json(Reponses.error('Failed'));
};

module.exports = create;
