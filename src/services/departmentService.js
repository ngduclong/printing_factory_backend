const mongoose = require('mongoose');
const { BaseService } = require('./baseService');

exports.DepartmentService = {
  basicFields: ['description'],
  populateFields: ['name'],

  getLookup: function (alias = '') {
    if (alias) return [...BaseService.getLookup(mongoose.model('Department'), alias)];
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

  getPopulates: function () {
    return [];
  },

  getPopulate: function (path = 'department') {
    return [
      {
        path: path,
        select: `${this.populateFields.join(' ')} ${BaseService.populateFields.join(' ')}`,
      },
    ];
  },

  parse: function (model, isFlowEnabledChild = false, unsetItemRemoved = true, isLimit = false) {
    if (!model) return null;
    if (model.removed && unsetItemRemoved) return null;

    let newData = BaseService.parse(model, isLimit);
    if (newData.id || newData.name) {
      if (!isLimit) {
        BaseService.mergeObject(this.populateFields, model, newData);
        BaseService.mergeObject(this.basicFields, model, newData);
      }
    }

    return newData;
  },

  objectToString: function (item) {
    return BaseService.objectToString(item, [...this.basicFields, ...this.populateFields]);
  },
};
