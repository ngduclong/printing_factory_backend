const mongoose = require('mongoose');

const { BaseService } = require('./baseService');
const { ROLE } = require('@/constants');

exports.RoleService = {
  basicFields: [
    'taskRoles',
    'deviceTypeRoles',
    'deviceRoles',
    'departmentRoles',
    'employeeRoles',
    'reportRoles',
    'userRoles',
    'roleRoles',
    'priceRoles',
    'settingRoles',
    'logRoles',
  ],
  populateFields: ['name'],

  getLookup: function (alias = '', hasUnWind = true) {
    if (alias) return [...BaseService.getLookup(mongoose.model('Role'), alias, hasUnWind)];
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

  getPopulate: function (path = 'roles', isShowBasicFields = false) {
    return [
      {
        path: path,
        select: `${this.populateFields.join(' ')} ${BaseService.populateFields.join(' ')} ${
          isShowBasicFields ? this.basicFields.join(' ') : ''
        }`,
      },
    ];
  },

  getPopulates: function () {
    return [];
  },

  parse: function (model, isFlowEnabledChild = false, unsetItemRemoved = true, isLimit = false) {
    let newData = BaseService.parseRole(model, isFlowEnabledChild, unsetItemRemoved, isLimit);

    if (newData.id || newData.name) {
      if (!isLimit) {
        BaseService.mergeObject(this.populateFields, model, newData);
        BaseService.mergeObject(this.basicFields, model, newData);
      }
    }
    return newData;
  },

  parseRole: function (role) {
    let rs = null;
    if (role) {
      rs = {};
      if (role.taskRoles?.length) rs['task'] = role.taskRoles;
      if (role.deviceTypeRoles?.length) rs['devicetype'] = role.deviceTypeRoles;
      if (role.deviceRoles?.length) rs['device'] = role.deviceRoles;
      if (role.departmentRoles?.length) rs['department'] = role.departmentRoles;
      if (role.employeeRoles?.length) rs['employee'] = role.employeeRoles;
      if (role.reportRoles?.length) rs['report'] = role.reportRoles;
      if (role.priceRoles?.length) rs['price'] = role.priceRoles;
      if (role.roleRoles?.length) rs['role'] = role.roleRoles;
      if (role.userRoles?.length) rs['user'] = role.userRoles;
      if (role.settingRoles?.length) rs['setting'] = role.settingRoles;
      if (role.logRoles?.length) rs['log'] = role.logRoles;
    }

    return rs;
  },

  parseRoles: function (roles, isAdmin = false) {
    let rs = null;
    if (!roles) roles = [];

    if (isAdmin) {
      let role = { enabled: true, removed: false };
      this.basicFields.forEach((field) => {
        role[field] = [ROLE.Create, ROLE.Read, ROLE.Update, ROLE.Delete];
      });
      roles.push(role);
    }

    if (roles?.length) {
      rs = {};

      roles.forEach((role) => {
        if (role.removed || !role.enabled) return;
        const roleParsed = this.parseRole(role);
        Object.entries(roleParsed).forEach(([key, value]) => {
          rs[key] = [...new Set([...(rs[key]?.length ? rs[key] : []), ...(value || [])])];
        });
      });

      Object.entries(rs).forEach(([key, value]) => {
        if (Array.isArray(value) && value.length)
          switch (key) {
            case 'task':
              rs[`${key}Path`] = '/admins/task';
              break;
            case 'devicetype':
              rs[`${key}Path`] = '/admins/devicetype';
              break;
            case 'device':
              rs[`${key}Path`] = '/admins/device';
              break;
            case 'department':
              rs[`${key}Path`] = '/admins/department';
              break;
            case 'employee':
              rs[`${key}Path`] = '/admins/employee';
              break;
            case 'report':
              rs[`${key}Path`] = '/admins/report/employee';
              break;
            case 'user':
              rs[`${key}Path`] = '/admins/management/user';
              break;
            case 'price':
              rs[`${key}Path`] = '/admins/management/price';
              break;
            case 'role':
              rs[`${key}Path`] = '/admins/management/role';
              break;
            case 'setting':
              rs[`${key}Path`] = '/admins/management/setting';
              break;
            case 'log':
              rs[`${key}Path`] = '/admins/management/log';
              break;
          }
      });
      if (Object.keys(rs).length === 0) rs = null;
    }
    return rs;
  },

  objectToString: function (item) {
    return BaseService.objectToString(item, [...this.basicFields, ...this.populateFields]);
  },

  canRead: function (roles) {
    if (!roles && !Array.isArray(roles)) return false;

    return (
      roles.includes(ROLE.Read) ||
      roles.includes(ROLE.Create) ||
      roles.includes(ROLE.Update) ||
      roles.includes(ROLE.Delete)
    );
  },
};
