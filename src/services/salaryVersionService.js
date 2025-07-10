const mongoose = require('mongoose');
const { Models } = require('@/models/utils/models');

const { BaseService } = require('./baseService');
const { EmployeeService } = require('./employeeService');

exports.SalaryVersionService = {
  basicFields: [],
  populateFields: ['salaryCoefficient', 'basicSalary', 'timeSalary'],

  getLookup: function (alias = '') {
    if (alias)
      return [
        ...BaseService.getLookup(mongoose.model('SalaryVersion'), alias),
        // ...EmployeeService.getLookup(`${alias}.parent`),
      ];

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

  getPopulate: function (path = 'salaryVersion') {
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

  setVersion: async function (id, parentId, salaryCoefficient, basicSalary, timeSalary) {
    return await Models.setVersion(mongoose.model('SalaryVersion'), id, parentId, {
      salaryCoefficient: salaryCoefficient,
      basicSalary: basicSalary,
      timeSalary: timeSalary,
    });
  },

  setUsed: async function (id) {
    return await Models.setUsed(mongoose.model('SalaryVersion'), id);
  },

  parse: function (model, isFlowEnabledChild = false, unsetItemRemoved = true, isLimit = false) {
    if (!model) return null;
    if (model.removed && unsetItemRemoved) return null;

    let newData = BaseService.parse(model, isLimit);
    if (newData.id) {
      if (!isLimit) {
        BaseService.mergeObject(this.populateFields, model, newData);
        BaseService.mergeObject(this.basicFields, model, newData);

        if (typeof model.parent !== 'undefined')
          newData.parent = EmployeeService.parse(model.parent);
      }
    }

    return newData;
  },

  objectToString: function (item) {
    return BaseService.objectToString(item, [
      ...this.basicFields,
      ...this.populateFields,
      'parent',
    ]);
  },
};
