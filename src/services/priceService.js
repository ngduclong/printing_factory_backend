const mongoose = require('mongoose');
const { Models } = require('@/models/utils/models');
const { Texts } = require('@/helpers');

const { BaseService } = require('./baseService');

exports.PriceService = {
  basicFields: ['description'],
  populateFields: ['name', 'code', 'jobRequirement', 'unit', 'quotaCoefficient', 'price'],

  getLookup: function (alias = '') {
    if (alias) return [...BaseService.getLookup(mongoose.model('Price'), alias)];

    return [];
  },

  getFilterResultProject: function (alias = '') {
    return {
      ...BaseService.getResultProjectObjects(alias, false, [
        '_id',
        ...this.basicFields,
        ...this.populateFields,
      ]),
    };
  },

  getFieldSelection: function (alias = '', isFirst = false) {
    return {
      ...BaseService.getResultProjectObjects(`$${alias ? alias : ''}`, isFirst),
      ...BaseService.getResultProjectObjects(`$${alias ? alias : ''}`, isFirst, [
        ...this.populateFields,
        ...BaseService.populateFields,
      ]),
    };
  },

  getPopulate: function (path = 'price') {
    return [
      {
        path: path,
        select: `${this.populateFields.join(' ')} ${BaseService.populateFields.join(' ')}`,
        populate: this.getPopulates(),
      },
    ];
  },

  getPopulates: function () {
    return [];
  },

  getItemCanRunningByCode: async function (code) {
    if (code) {
      if (code.length < 5) {
        const numCode = Texts.parseInt(code, null);
        if (numCode) {
          code = `${numCode.toString().padStart(5, '0')}`;
        }
      }

      const item = await Models.getItem(mongoose.model('Price'), {
        code: code,
        enabled: true,
      });
      if (item) return item;
    }

    return null;
  },

  parse: function (model, isFlowEnabledChild = false, unsetItemRemoved = true, isLimit = false) {
    if (!model) return null;
    if (model.removed && unsetItemRemoved) return null;

    let newData = BaseService.parse(model, isLimit);
    if (newData.id || newData.name) {
      if (typeof model.code !== 'undefined') newData.code = model.code;

      if (!isLimit) {
        BaseService.mergeObject(this.populateFields, model, newData);
        BaseService.mergeObject(this.basicFields, model, newData);

        if (typeof model.priceVersion !== 'undefined') newData.priceVersion = model.priceVersion;
      }
    }

    return newData;
  },

  objectToString: function (item) {
    return BaseService.objectToString(item, [
      ...this.basicFields,
      ...this.populateFields,
      'priceVersion',
    ]);
  },
};
