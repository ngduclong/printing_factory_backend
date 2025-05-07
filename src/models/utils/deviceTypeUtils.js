const mongoose = require('mongoose');
const { BaseUtils } = require('./baseUtils');

exports.DeviceTypeUtils = {
  basicFields: ['description'],
  populateFields: ['name', 'code'],

  getLookup: function (alias = '') {
    if (alias) return [...BaseUtils.getLookup(mongoose.model('DeviceType'), alias)];

    return [];
  },

  getFilterResultProject: function (alias = '') {
    return {
      ...BaseUtils.getResultProjectObjects(alias, false, [
        '_id',
        ...this.basicFields,
        ...this.populateFields,
      ]),
    };
  },

  getFieldSelection: function (alias = '', isFirst = false) {
    return {
      ...BaseUtils.getResultProjectObjects(`$${alias ? alias : ''}`, isFirst),
      ...BaseUtils.getResultProjectObjects(`$${alias ? alias : ''}`, isFirst, [
        ...this.populateFields,
        ...BaseUtils.populateFields,
      ]),
    };
  },

  getPopulate: function (path = 'type') {
    return [
      {
        path: path,
        select: `${this.populateFields.join(' ')} ${BaseUtils.populateFields.join(' ')}`,
      },
    ];
  },

  getPopulates: function () {
    return [];
  },

  parse: function (model, isFlowEnabledChild = false, unsetItemRemoved = true) {
    if (!model) {
      return null;
    }
    if (model.removed && unsetItemRemoved) {
      return null;
    }

    let newData = BaseUtils.parse(model);
    if (newData.id || newData.name) {
      if (typeof model.code !== 'undefined') {
        newData.code = model.code;
      }
      if (typeof model.description !== 'undefined') {
        newData.description = model.description;
      }

      return newData;
    }

    return null;
  },
};
