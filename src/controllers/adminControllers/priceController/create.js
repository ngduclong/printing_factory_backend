// const { migrate } = require('./migrate');
// const { BaseService } = require('@/services/baseService');
const { PriceVersionService } = require('@/services/priceVersionService');
const { CounterService } = require('@/services/CounterService');

const { Models } = require('@/models/utils/models');
const { Texts, Dates, Reponses } = require('@/helpers');

const create = async (Model, req, res) => {
  let { name, jobRequirement, unit, quotaCoefficient, price, description, enabled } = req.body;
  name = Texts.parser(name);
  jobRequirement = Texts.parser(jobRequirement);
  unit = Texts.parser(unit);
  quotaCoefficient = Texts.parseFloat(quotaCoefficient, null);
  price = Texts.parseInt(price, null);
  description = Texts.parser(description);
  enabled = enabled ? true : false;

  // check code
  if (await Models.isItemExist(Model, null, { name: name }))
    return res.status(403).json(Reponses.error('Price name already exist'));

  const created = new Date();
  // const keyword = Texts.join([name, uid, code, password, description]);
  const body = {
    name: name,
    code: await CounterService.getSequenceValue(Model.modelName),
    jobRequirement: jobRequirement,
    unit: unit,
    quotaCoefficient: quotaCoefficient,
    price: price,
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

    // const item = await Models.getItemById(Model, result._id, BaseService.getPopulate());
    // return res.status(200).json(Reponses.success(migrate(item)));
    return res.status(200).json(Reponses.success(null));
  }

  return res.status(403).json(Reponses.error('Failed'));
};

module.exports = create;
