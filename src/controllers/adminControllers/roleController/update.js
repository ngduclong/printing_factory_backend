const { migrate } = require('./migrate');
const { BaseUtils } = require('@/models/utils/baseUtils');

const mongoose = require('mongoose');
const CenterModel = mongoose.model('Center');
const BookstoreModel = mongoose.model('Bookstore');

const { Texts, Dates, Reponses } = require('@/helpers');
const { Models } = require('@/models/utils/models');

const update = async (Model, req, res) => {
  let {
    id,
    code,
    name,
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
  if (await Models.isItemExist(Model, id, null, code))
    return res.status(403).json(Reponses.error('Item code already exist'));

  // check center
  const centerIds = role.centers.map((x) => x.id);
  const rsCenterMsg = await Models.isExistIds(CenterModel, centerIds);
  if (rsCenterMsg) return res.status(403).json(Reponses.error(rsCenterMsg));

  // check bookstore
  const bsIds = role.bookstores.map((x) => x.id);
  const rsBsMsg = await Models.isExistIds(BookstoreModel, bsIds);
  if (rsBsMsg) return res.status(403).json(Reponses.error(rsBsMsg));

  // get item
  const item = await Models.getItemById(Model, id);
  if (!item) return res.status(403).json(Reponses.error('Item not exist'));

  const updated = new Date();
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

  if (result) return res.status(200).json(Reponses.success(migrate(result)));

  return res.status(403).json(Reponses.error('Failed'));
};

module.exports = update;
