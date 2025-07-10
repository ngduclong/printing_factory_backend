const { migrate } = require('./migrate');
const { BaseService } = require('@/services/baseService');

const { TASK_STATUS } = require('@/constants');

const { Models } = require('@/models/utils/models');
// const { TaskService } = require('@/services/taskService');
const { Validates, Texts, Reponses } = require('@/helpers');

const create = async (Model, req, res) => {
  let {
    name,
    quantity,
    productName,
    productSize,
    barcode,
    contractNo,
    customer,
    description,
    enabled,
  } = req.body;

  name = Texts.parser(name, null);
  quantity = Texts.parseInt(quantity, null);
  productName = Texts.parser(productName);
  productSize = Texts.parser(productSize);
  barcode = Texts.parser(barcode);
  contractNo = Texts.parser(contractNo);
  customer = Texts.parser(customer);
  description = Texts.parser(description);
  enabled = enabled ? true : false;

  const task = migrate(req.body);

  if (!Validates.isTaskCode(name)) return res.status(403).json(Reponses.error('Task name invalid'));

  if (await Models.isItemExist(Model, null, { name: name }))
    return res.status(403).json(Reponses.error('Task name already exist'));

  let newItem = {};
  newItem.name = name;
  newItem.quantity = quantity;
  newItem.productName = productName;
  newItem.productSize = productSize;
  newItem.barcode = barcode;
  newItem.contractNo = contractNo;
  newItem.customer = customer;
  newItem.description = description;
  newItem.docDate = task.docDate;
  newItem.status = TASK_STATUS.Pending;
  newItem.updated = new Date();
  newItem.created = new Date();
  newItem.enabled = enabled;
  newItem.updatedBy = req.user.id;
  newItem.createdBy = req.user.id;

  const body = {
    name: newItem.name,
    quantity: newItem.quantity,
    productName: newItem.productName,
    productSize: newItem.productSize,
    barcode: newItem.barcode,
    contractNo: newItem.contractNo,
    customer: newItem.customer,
    description: newItem.description,
    docDate: newItem.docDate,
    status: newItem.status,
    enabled: newItem.enabled,
    created: newItem.created,
    updated: newItem.created,
    createdBy: newItem.createdBy,
    updatedBy: newItem.updatedBy,
    // ...(await TaskService.getKeyword(item)),
  };

  const result = await new Model({
    ...body,
  }).save();

  if (result) {
    const item = await Models.getItemById(Model, result._id, BaseService.getPopulate());

    // return res.status(200).json(Reponses.success(migrate(result)));
    return res.status(200).json(Reponses.success(null));
  }

  return res.status(403).json(Reponses.error('Failed'));
};

module.exports = create;
