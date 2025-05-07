const mongoose = require('mongoose');

const { Models } = require('./models');
const { Logger } = require('@/helpers');

const { BaseUtils } = require('./baseUtils');
const { DepartmentUtils } = require('./departmentUtils');

exports.EmployeeUtils = {
  basicFields: ['password', 'description'],
  populateFields: ['name', 'code', 'uid'],

  getLookup: function (alias = '') {
    if (alias)
      return [
        ...BaseUtils.getLookup(mongoose.model('Employee'), alias),
        ...DepartmentUtils.getLookup(`${alias}.department`),
      ];

    return [...DepartmentUtils.getLookup(`department`)];
  },

  getFilterResultProject: function (alias = '') {
    return {
      ...BaseUtils.getResultProjectObjects(alias, false, [
        '_id',
        ...this.basicFields,
        ...this.populateFields,
      ]),
      department: {
        ...BaseUtils.getResultProjectObjects('$department', false, [
          '_id',
          ...DepartmentUtils.populateFields,
          ...BaseUtils.populateFields,
        ]),
      },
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

  getPopulate: function (path = 'employee') {
    return [
      {
        path: path,
        select: `${this.populateFields.join(' ')} ${BaseUtils.populateFields.join(' ')}`,
        populate: this.getPopulates(),
      },
    ];
  },

  getPopulates: function () {
    return DepartmentUtils.getPopulate('department');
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
    const Model = mongoose.model('Employee');
    return this.parse(await Models.getItem(Model, { uid: uid, enabled: true }));
  },

  getItemByCode: async function (code) {
    const Model = mongoose.model('Employee');
    return this.parse(await Models.getItem(Model, { code: code, enabled: true }));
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
      if (typeof model.uid !== 'undefined') {
        newData.uid = model.uid;
      }
      if (typeof model.code !== 'undefined') {
        newData.code = model.code;
      }
      if (typeof model.password !== 'undefined') {
        newData.password = model.password;
      }
      if (typeof model.description !== 'undefined') {
        newData.description = model.description;
      }

      if (typeof model.department !== 'undefined') {
        newData.department = DepartmentUtils.parse(model.department);
        if (typeof newData.department?.enabled !== 'undefined') {
          if (isFlowEnabledChild && !newData.type?.enabled) {
            newData.enabled = false;
          }
        }
      }

      if (typeof model.departmentName !== 'undefined') {
        newData.departmentName = model.departmentName;
      }

      return newData;
    }

    return null;
  },
};
