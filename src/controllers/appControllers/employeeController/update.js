// const { migrate } = require('./migrate');
const { BaseService } = require('@/services/baseService');
const { EmployeeService } = require('@/services/employeeService');
const { LogService } = require('@/services/logService');
const { SalaryVersionService } = require('@/services/salaryVersionService');

const { Models } = require('@/models/utils/models');
const { Texts, Reponses } = require('@/helpers');
const { ACTION_LOG } = require('@/constants');

const update = async (Model, req, res) => {
  let {
    id,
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
  if (await Models.isItemExist(Model, id, { uid: uid }))
    return res.status(403).json(Reponses.error('UID already exist'));

  // check code
  if (await Models.isItemExist(Model, id, { code: code }))
    return res.status(403).json(Reponses.error('Employee code already exist'));

  // get item
  const item = await Models.getItemById(Model, id);
  if (!item) return res.status(403).json(Reponses.error('Item not exist'));

  const updated = new Date();
  // const keyword = Texts.join([name, uid, code, password, description]);
  const body = {
    uid: uid,
    name: name,
    code: code,
    password: password,
    salaryCoefficient: salaryCoefficient,
    basicSalary: basicSalary,
    timeSalary: timeSalary,
    department: Models.parseObjectId(department),
    description: description,
    enabled: enabled,
    updated: updated,
    updatedBy: req.user.id,
    // keywordShort: keyword,
    // keyword: Texts.join([Dates.format(item.created, true), Dates.format(updated, true), keyword]),
  };

  const result = await Model.findOneAndUpdate({ _id: id, removed: false }, body, {
    new: true, // return the new result instead of the old one
    runValidators: true,
  })
    .populate(BaseService.getPopulate())
    .exec();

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

    const oldResult = EmployeeService.objectToString(item);
    if (oldResult != EmployeeService.objectToString(result))
      LogService.log(Model.modelName, item._id, ACTION_LOG.Update, oldResult, req.user.id);

    // return res.status(200).json(Reponses.success(migrate(result)));
    return res.status(200).json(Reponses.success(null));
  }

  return res.status(403).json(Reponses.error('Failed'));
};

module.exports = update;
