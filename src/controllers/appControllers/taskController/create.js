const { migrate } = require('./migrate');
const { BaseUtils } = require('@/models/utils/baseUtils');

const { TASK_STATUS } = require('@/constants');

const { Models } = require('@/models/utils/models');
const { TaskUtils } = require('@/models/utils/taskUtils');
const { Validates, Texts, Dates, Reponses } = require('@/helpers');

const create = async (Model, req, res) => {
  let { name, quantity, productName, productSize, description, enabled } = req.body;
  name = Texts.parser(name, null);
  quantity = Texts.parseInt(quantity);
  productName = Texts.parser(productName);
  productSize = Texts.parser(productSize);
  description = Texts.parser(description);
  enabled = enabled ? true : false;

  const task = migrate(req.body);

  if (!Validates.isTaskCode(name)) return res.status(403).json(Reponses.error('Task name invalid'));

  if (await Models.isItemExist(Model, null, name, null, null))
    return res.status(403).json(Reponses.error('Task name already exist'));

  let item = {};
  item.name = name;
  item.quantity = quantity;
  item.productName = productName;
  item.productSize = productSize;
  item.description = description;
  item.docDate = task.docDate;
  item.status = TASK_STATUS.Pending;
  item.updated = new Date();
  item.created = new Date();
  item.enabled = enabled;
  item.updatedBy = req.user.id;
  item.createdBy = req.user.id;

  const body = {
    name: item.name,
    quantity: item.quantity,
    productName: item.productName,
    productSize: item.productSize,
    description: item.description,
    docDate: item.docDate,
    // complatedDate: task.complatedDate,
    status: item.status,
    enabled: item.enabled,
    created: item.created,
    updated: item.created,
    createdBy: item.createdBy,
    updatedBy: item.updatedBy,
    ...(await TaskUtils.getKeyword(item)),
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
