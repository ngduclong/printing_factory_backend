const mongoose = require('mongoose');
const { Models } = require('@/models/utils/models');

const { BaseService } = require('./baseService');

exports.LogService = {
  basicFields: [],
  populateFields: ['model', 'modelId', 'action', 'value'],

  getLookup: function (alias = '') {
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

  getPopulate: function (path = 'log') {
    return [
      {
        path: path,
        select: `${this.populateFields.join(' ')} ${BaseService.populateFields.join(' ')}`,
      },
    ];
  },

  getPopulates: function () {
    return [];
  },

  log: async function (model, modeId, action, value, createdBy = null) {
    const now = new Date();
    try {
      // const keyword = Texts.join([model, action, value]);
      let body = {
        model: model,
        modelId: modeId,
        action: action,
        value: value,
        created: now,
        createdBy: createdBy,
        // keywordShort: keyword,
        // keyword: Texts.join([Dates.format(now, true), keyword]),
      };

      await Models.addItem(mongoose.model('Log'), body);
    } catch (err) {
      console.log(`addLog error : ${err}`);
    }
  },

  parse: function (model, isFlowEnabledChild = false, isLimit = false) {
    if (!model) return null;
    if (model.removed) return null;

    let newData = BaseService.parse(model, isLimit);

    if (typeof model.model !== 'undefined') newData.model = model.model;
    if (typeof model.modelId !== 'undefined') newData.modelId = model.modelId;

    if (newData.id || newData.modelId) {
      BaseService.mergeObject(this.populateFields, model, newData);
      BaseService.mergeObject(this.basicFields, model, newData);

      return newData;
    }

    return null;
  },
};
