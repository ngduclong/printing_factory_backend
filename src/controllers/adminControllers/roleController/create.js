const { migrate } = require('./migrate');
const { BaseUtils } = require('@/models/utils/baseUtils');

const mongoose = require('mongoose');
const CenterModel = mongoose.model('Center');
const BookstoreModel = mongoose.model('Bookstore');

const { Models } = require('@/models/utils/models');
const { Texts, Dates, Reponses } = require('@/helpers');

const create = async (Model, req, res) => {
  let {
    name,
    code,
    isShowFhubTv,
    isFhubTvEditer,
    isShowAutoTv,
    isClientGroupEditer,
    isClientEditer,
    isVideoEditer,
    enabled,
  } = req.body;
  name = Texts.parser(name);
  code = Texts.parser(code);
  isShowFhubTv = isShowFhubTv ? true : false;
  isFhubTvEditer = isFhubTvEditer ? true : false;
  isShowAutoTv = isShowAutoTv ? true : false;
  isClientGroupEditer = isClientGroupEditer ? true : false;
  isClientEditer = isClientEditer ? true : false;
  isVideoEditer = isVideoEditer ? true : false;
  enabled = enabled ? true : false;

  const role = Models.parseRole(req.body);

  // check item
  if (await Models.isItemExist(Model, null, null, code))
    return res.status(403).json(Reponses.error('Item code already exist'));

  // check center
  const centerIds = role.centers.map((x) => x.id);
  const rsCenterMsg = await Models.isExistIds(CenterModel, centerIds);
  if (rsCenterMsg) return res.status(403).json(Reponses.error(rsCenterMsg));

  // check bookstore
  const bsIds = role.bookstores.map((x) => x.id);
  const rsBsMsg = await Models.isExistIds(BookstoreModel, bsIds);
  if (rsBsMsg) return res.status(403).json(Reponses.error(rsBsMsg));

  const created = new Date();
  const keyword = Texts.join([name, code]);
  const body = {
    name: name,
    code: code,
    isShowFhubTv: isShowFhubTv,
    isFhubTvEditer: isFhubTvEditer,
    isShowAutoTv: isShowAutoTv,
    isClientEditer: isClientEditer,
    isClientGroupEditer: isClientGroupEditer,
    isVideoEditer: isVideoEditer,
    centers: centerIds,
    bookstores: bsIds,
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
