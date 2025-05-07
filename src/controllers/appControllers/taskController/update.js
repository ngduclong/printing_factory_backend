const { migrate } = require('./migrate');
const { BaseUtils } = require('@/models/utils/baseUtils');

const { Models } = require('@/models/utils/models');
const { TaskUtils } = require('@/models/utils/taskUtils');
const { Validates, Texts, Dates, Reponses } = require('@/helpers');
const { TaskItemUtils } = require('@/models/utils/taskItemUtils');
const { TASK_STATUS } = require('@/constants');

const update = async (Model, req, res) => {
  let { id, name, quantity, productName, productSize, description, enabled } = req.body;
  name = Texts.parser(name);
  quantity = Texts.parseInt(quantity, null);
  productName = Texts.parser(productName);
  productSize = Texts.parser(productSize);
  description = Texts.parser(description);
  enabled = enabled ? true : false;

  const task = migrate(req.body);

  if (!Validates.isTaskCode(name)) return res.status(403).json(Reponses.error('Task invalid'));

  // check item
  if (await Models.isItemExist(Model, id, name, null, null))
    return res.status(403).json(Reponses.error('Task name already exist'));

  // get item
  const item = await Models.getItemById(Model, id);
  if (!item) return res.status(403).json(Reponses.error('Item not exist'));

  const isChangeStatusCompleted =
    item.status == TASK_STATUS.Processed && task.status == TASK_STATUS.Completed;

  item.name = name;
  item.quantity = quantity;
  item.productName = productName;
  item.productSize = productSize;
  item.description = description;
  item.enabled = enabled;
  item.updatedBy = req.user.id;
  item.docDate = task.docDate;
  item.updated = new Date();

  if (isChangeStatusCompleted) item.status = task.status;

  const body = {
    name: item.name,
    quantity: item.quantity,
    productName: item.productName,
    productSize: item.productSize,
    description: item.description,
    docDate: task.docDate,
    // complatedDate: task.complatedDate,
    status: item.status,
    enabled: item.enabled,
    updated: item.updated,
    updatedBy: item.updatedBy,
    ...(await TaskUtils.getKeyword(item)),
  };

  const result = await Model.findOneAndUpdate({ _id: id, removed: false }, body, {
    new: true, // return the new result instead of the old one
    runValidators: true,
  })
    .populate(BaseUtils.getPopulate())
    .exec();

  if (result) {
    // if (isChangeStatusCompleted) await TaskItemUtils.setAllStatusCompletedByTaskId(item.id);

    return res.status(200).json(Reponses.success(migrate(result)));
  }

  return res.status(403).json(Reponses.error('Failed'));
};

module.exports = update;
