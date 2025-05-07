const mongoose = require('mongoose');
const { Models } = require('./models');
const { Texts, Dates } = require('@/helpers');

const { BaseUtils } = require('./baseUtils');

exports.SettingUtils = {
  // basicFields: ['description'],
  // populateFields: ['total', 'startDate', 'endDate'],

  // getLookup: function (alias = '') {
  //   return [
  //     ...BaseUtils.getLookup(mongoose.model('Worker'), alias),
  //     ...EmployeeUtils.getLookup(`${alias ? alias + '.' : ''}employee`),
  //   ];
  // },

  // getFilterResultProject: function (alias = '') {
  //   return {
  //     ...BaseUtils.getResultProjectObjects(alias, false, [
  // '_id',
  //       ...this.basicFields,
  //       ...this.populateFields,
  //     ]),
  //     employee: {
  //       ...BaseUtils.getResultProjectObjects('$employee', false, [
  //         ...EmployeeUtils.populateFields,
  //         ...BaseUtils.populateFields,
  //       ]),
  //     },
  //   };
  // },

  // getFieldSelection: function (alias = '', isFirst = false) {
  //   return {
  //     ...BaseUtils.getResultProjectObjects(`$${alias ? alias : ''}`, isFirst),
  //     ...BaseUtils.getResultProjectObjects(`$${alias ? alias : ''}`, isFirst, [
  //       ...this.populateFields,
  //       ...BaseUtils.populateFields,
  //     ]),
  //   };
  // },

  // getPopulates: function () {
  //   return EmployeeUtils.getPopulate('employee');
  // },

  // getPopulate: function (path = 'workers') {
  //   return [
  //     {
  //       path: path,
  //       select: `${this.populateFields.join(' ')} ${BaseUtils.populateFields.join(' ')}`,
  //       populate: this.getPopulates(),
  //     },
  //   ];
  // },

  // addItem: async function (
  //   employeeId,
  //   total = 0,
  //   startDate = new Date(),
  //   endDate = null,
  //   description = null
  // ) {
  //   let item = {
  //     total: total,
  //     startDate: startDate,
  //     endDate: endDate,
  //     description: description,
  //     employee: Models.parseObjectId(employeeId),
  //     updated: new Date(),
  //     created: new Date(),
  //   };

  //   const body = {
  //     employee: item.employee,
  //     total: item.total,
  //     startDate: item.startDate,
  //     endDate: item.endDate,
  //     description: item.description,
  //     enabled: true,
  //     created: item.created,
  //     updated: item.updated,
  //     createdBy: null,
  //     updatedBy: null,
  //     ...(await this.getKeyword(item)),
  //   };

  //   const Model = mongoose.model('Worker');
  //   return Models.parseWorker(await Models.addItem(Model, body));
  // },

  // setItem: async function (item) {
  //   if (!item) return null;

  //   item.updated = new Date();
  //   const body = {
  //     employee: item.employee,
  //     total: item.total,
  //     startDate: item.startDate,
  //     endDate: item.endDate,
  //     description: item.description,
  //     enabled: item.enabled,
  //     updated: item.updated,
  //     ...(await this.getKeyword(item)),
  //   };

  //   return Models.parseWorker(await Models.setItem(mongoose.model('Worker'), item.id, body));
  // },

  // setEndDate: async function (item) {
  //   if (!item) return null;

  //   item.updated = new Date();
  //   const body = {
  //     endDate: item.endDate,
  //     updated: item.updated,
  //     ...(await this.getKeyword(item)),
  //   };

  //   return Models.parseWorker(await Models.setItem(mongoose.model('Worker'), item.id, body));
  // },

  // setTotal: async function (item) {
  //   if (!item) return null;

  //   item.updated = new Date();
  //   const body = {
  //     total: item.total,
  //     ...(await this.getKeyword(item)),
  //   };

  //   return Models.parseWorker(await Models.setItem(mongoose.model('Worker'), item.id, body));
  // },

  // getKeyword: async function (item) {
  //   const keyword = Texts.join([item.total]);
  //   return {
  //     keywordShort: keyword,
  //     keyword: Texts.join([
  //       Dates.format(item.updated, true),
  //       Dates.format(item.created, true),
  //       Dates.format(item.startDate, true),
  //       Dates.format(item.endDate, true),
  //       keyword,
  //     ]),
  //   };
  // },

  // // setCounting: async function (id, increment = 0, total = 0) {
  // //   if (!id) return null;
  // //   if (increment <= 0 || total <= 0) return null;

  // //   const Model = mongoose.model('Worker');
  // //   const body = {};

  // //   if (increment > 0) body.$inc = { counting: increment };
  // //   if (total > 0) body.$set = { total: total };

  // //   const result = Models.parseWorker(
  // //     await Model.findOneAndUpdate({ _id: id }, body, { new: true })
  // //   );

  // getItemByID: async function (id) {
  //   const Model = mongoose.model('Worker');
  //   return await Models.getItem(Model, { _id: id, enabled: true });
  // },

  parse: function (model, isFlowEnabledChild = false, unsetItemRemoved = true) {
    if (!model) {
      return null;
    }
    if (model.removed && unsetItemRemoved) {
      return null;
    }

    let newData = BaseUtils.parse(model);
    if (newData.id) {
      if (typeof model.settingKey !== 'undefined') {
        newData.settingKey = model.settingKey;
      }
      if (typeof model.valueType !== 'undefined') {
        newData.valueType = model.valueType;
      }
      if (typeof model.settingValue !== 'undefined') {
        newData.settingValue = model.settingValue;
      }

      return newData;
    }

    return null;
  },
};
