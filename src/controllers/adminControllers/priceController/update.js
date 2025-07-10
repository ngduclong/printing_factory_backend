// const { migrate } = require('./migrate');
const { BaseService } = require('@/services/baseService');
const { PriceService } = require('@/services/priceService');
const { LogService } = require('@/services/logService');
const { PriceVersionService } = require('@/services/priceVersionService');

const { Models } = require('@/models/utils/models');
const { Texts, Dates, Reponses } = require('@/helpers');
const { ACTION_LOG } = require('@/constants');

const update = async (Model, req, res) => {
  let { id, name, jobRequirement, unit, quotaCoefficient, price, description, enabled } = req.body;
  name = Texts.parser(name);
  jobRequirement = Texts.parser(jobRequirement);
  unit = Texts.parseInt(unit, null);
  quotaCoefficient = Texts.parseFloat(quotaCoefficient, null);
  price = Texts.parseInt(price, null);
  description = Texts.parser(description);
  enabled = enabled ? true : false;

  // check code
  if (await Models.isItemExist(Model, id, { name: name }))
    return res.status(403).json(Reponses.error('Price name already exist'));

  // get item
  const item = await Models.getItemById(Model, id);
  if (!item) return res.status(403).json(Reponses.error('Item not exist'));

  const updated = new Date();
  // const keyword = Texts.join([name, uid, code, password, description]);
  const body = {
    name: name,
    jobRequirement: jobRequirement,
    unit: unit,
    quotaCoefficient: quotaCoefficient,
    price: price,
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
    const versionId = await PriceVersionService.setVersion(
      result.salary,
      result._id,
      unit,
      quotaCoefficient,
      price
    );
    if (result.priceVersion != versionId) {
      result.priceVersion = versionId;
      result.save();
    }

    const oldResult = PriceService.objectToString(item);
    if (oldResult != PriceService.objectToString(result))
      LogService.log(Model.modelName, item._id, ACTION_LOG.Update, oldResult, req.user.id);

    // return res.status(200).json(Reponses.success(migrate(result)));
    return res.status(200).json(Reponses.success(null));
  }

  return res.status(403).json(Reponses.error('Failed'));
};

module.exports = update;
