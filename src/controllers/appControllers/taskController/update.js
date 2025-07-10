const { migrate } = require('./migrate');
const { BaseService } = require('@/services/baseService');
const { TaskService } = require('@/services/taskService');
const { LogService } = require('@/services/logService');

const { Models } = require('@/models/utils/models');
const { Validates, Texts, Reponses } = require('@/helpers');
// const { TaskItemService } = require('@/services/taskItemService');
const { TASK_STATUS, ACTION_LOG } = require('@/constants');

const update = async (Model, req, res) => {
  let {
    id,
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

  name = Texts.parser(name);
  quantity = Texts.parseInt(quantity, null);
  productName = Texts.parser(productName);
  productSize = Texts.parser(productSize);
  barcode = Texts.parser(barcode);
  contractNo = Texts.parser(contractNo);
  customer = Texts.parser(customer);
  description = Texts.parser(description);
  enabled = enabled ? true : false;

  const task = migrate(req.body);

  if (!Validates.isTaskCode(name)) return res.status(403).json(Reponses.error('Task invalid'));

  // check item
  if (await Models.isItemExist(Model, id, { name: name }))
    return res.status(403).json(Reponses.error('Task name already exist'));

  // get item
  const item = await Models.getItemById(Model, id);
  if (!item) return res.status(403).json(Reponses.error('Item not exist'));

  let newItem = Models.clone(item);
  const isChangeStatusCompleted =
    (newItem.status == TASK_STATUS.Processed && task.status == TASK_STATUS.Completed) ||
    (newItem.status == TASK_STATUS.Completed && task.status == TASK_STATUS.Processed);

  newItem.name = name;
  newItem.quantity = quantity;
  newItem.productName = productName;
  newItem.productSize = productSize;
  newItem.barcode = barcode;
  newItem.contractNo = contractNo;
  newItem.customer = customer;
  newItem.description = description;
  newItem.enabled = enabled;
  newItem.updatedBy = req.user.id;
  newItem.docDate = task.docDate;
  newItem.updated = new Date();

  if (isChangeStatusCompleted) newItem.status = task.status;

  const body = {
    name: newItem.name,
    quantity: newItem.quantity,
    productName: newItem.productName,
    productSize: newItem.productSize,
    barcode: newItem.barcode,
    contractNo: newItem.contractNo,
    customer: newItem.customer,
    description: newItem.description,
    docDate: task.docDate,
    // complatedDate: task.complatedDate,
    status: newItem.status,
    enabled: newItem.enabled,
    updated: newItem.updated,
    updatedBy: newItem.updatedBy,
    // ...(await TaskService.getKeyword(newItem)),
  };

  const result = await Model.findOneAndUpdate({ _id: id, removed: false }, body, {
    new: true, // return the new result instead of the old one
    runValidators: true,
  })
    .populate(BaseService.getPopulate())
    .exec();

  if (result) {
    // if (isChangeStatusCompleted) await TaskItemService.setAllStatusCompletedByTaskId(item.id);

    const oldResult = TaskService.objectToString(item);
    if (oldResult != TaskService.objectToString(result))
      LogService.log(Model.modelName, item._id, ACTION_LOG.Update, oldResult, req.user.id);

    // return res.status(200).json(Reponses.success(migrate(result)));
    return res.status(200).json(Reponses.success(null));
  }

  return res.status(403).json(Reponses.error('Failed'));
};

module.exports = update;
