const mongoose = require('mongoose');
const { BaseUtils } = require('./baseUtils');

exports.DepartmentUtils = {
  basicFields: ['description'],
  populateFields: ['name'],

  getLookup: function (alias = '') {
    if (alias) return [...BaseUtils.getLookup(mongoose.model('Department'), alias)];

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

  getPopulates: function () {
    return [];
  },

  getPopulate: function (path = 'department') {
    return [
      {
        path: path,
        select: `${this.populateFields.join(' ')} ${BaseUtils.populateFields.join(' ')}`,
      },
    ];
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
      if (typeof model.description !== 'undefined') {
        newData.description = model.description;
      }

      return newData;
    }

    return null;
  },
};
