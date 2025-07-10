const mongoose = require('mongoose');
const { Models } = require('@/models/utils/models');

const { BaseService } = require('./baseService');
const { DepartmentService } = require('./departmentService');

exports.EmployeeService = {
  basicFields: ['password', 'description'],
  populateFields: ['name', 'code', 'uid', 'salaryCoefficient', 'basicSalary', 'timeSalary'],

  getLookup: function (alias = '') {
    if (alias)
      return [
        ...BaseService.getLookup(mongoose.model('Employee'), alias),
        ...DepartmentService.getLookup(`${alias}.department`),
      ];

    return [...DepartmentService.getLookup(`department`)];
  },

  getFilterResultProject: function (alias = '') {
    return {
      ...BaseService.getResultProjectObjects(alias, false, [
        '_id',
        ...this.basicFields,
        ...this.populateFields,
      ]),
      department: {
        ...BaseService.getResultProjectObjects('$department', false, [
          '_id',
          ...DepartmentService.populateFields,
          ...BaseService.populateFields,
        ]),
      },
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

  getPopulate: function (path = 'employee') {
    return [
      {
        path: path,
        select: `${this.populateFields.join(' ')} ${BaseService.populateFields.join(' ')}`,
        populate: this.getPopulates(),
      },
    ];
  },

  getPopulates: function () {
    return DepartmentService.getPopulate('department');
  },

  getUserCode: async function (uid, code, password) {
    const Model = mongoose.model('Employee');

    if (uid) {
      const item = await Models.getItem(Model, { uid: uid, enabled: true });
      if (item) return item.code;

      return null;
    }

    if (code && password) {
      const item = await Models.getItem(Model, {
        code: code,
        password: password,
        enabled: true,
      });
      if (item) return item.code;

      return null;
    }

    return null;
  },

  getUID: async function (uid, code, password) {
    const Model = mongoose.model('Employee');

    if (uid) {
      const item = await Models.getItem(Model, { uid: uid, enabled: true });
      if (item) return item.uid;

      return null;
    }

    if (code && password) {
      const item = await Models.getItem(Model, {
        code: code,
        password: password,
        enabled: true,
      });
      if (item) return item.uid;

      return null;
    }

    return null;
  },

  // login: async function (data) {
  //   const Model = mongoose.model('Employee');

  //   if (data.UID) {
  //     const item = await Models.getItem(Model, { uid: data.UID, enabled: true });
  //     if (item) return true;

  //     return false;
  //   }

  //   if (data.code && data.password) {
  //     const item = await Models.getItem(Model, {
  //       code: data.code,
  //       password: data.password,
  //       enabled: true,
  //     });
  //     if (item) return true;

  //     return false;
  //   }

  //   return false;
  // },

  getItemByUID: async function (uid) {
    return this.parse(
      await Models.getItem(mongoose.model('Employee'), { uid: uid, enabled: true })
    );
  },

  getItemByCode: async function (code) {
    return this.parse(
      await Models.getItem(mongoose.model('Employee'), { code: code, enabled: true })
    );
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

        if (typeof model.salaryVersion !== 'undefined') newData.salaryVersion = model.salaryVersion;

        if (typeof model.departmentName !== 'undefined')
          newData.departmentName = model.departmentName;

        if (typeof model.department !== 'undefined')
          newData.department = DepartmentService.parse(model.department);

        if (typeof newData.department?.enabled !== 'undefined')
          if (isFlowEnabledChild && !newData.type?.enabled) newData.enabled = false;
      }
    }

    return newData;
  },

  objectToString: function (item) {
    return BaseService.objectToString(item, [
      ...this.basicFields,
      ...this.populateFields,
      'department',
      'salaryVersion',
    ]);
  },
};
