const mongoose = require('mongoose');
const { Models } = require('@/models/utils/models');
const { Networks } = require('@/helpers');

const { BaseService } = require('./baseService');
const { DeviceTypeService } = require('./deviceTypeService');

exports.DeviceService = {
  basicFields: ['info', 'description'],
  populateFields: ['name', 'code', 'eui', 'online'],

  getLookup: function (alias = '') {
    if (alias)
      return [
        ...BaseService.getLookup(mongoose.model('Device'), alias),
        ...DeviceTypeService.getLookup(`${alias}.type`),
      ];

    return [...DeviceTypeService.getLookup(`type`)];
  },

  getFilterResultProject: function (alias = '') {
    return {
      ...BaseService.getResultProjectObjects(alias, false, [
        '_id',
        ...this.basicFields,
        ...this.populateFields,
      ]),
      type: {
        ...BaseService.getResultProjectObjects('$type', false, [
          '_id',
          ...DeviceTypeService.populateFields,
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

  getPopulate: function (path = 'device') {
    return [
      {
        path: path,
        select: `${this.populateFields.join(' ')} ${BaseService.populateFields.join(' ')}`,
        populate: this.getPopulates(),
      },
    ];
  },

  getPopulates: function () {
    return DeviceTypeService.getPopulate('type');
  },

  keepAlive: async function (eui) {
    await mongoose
      .model('Device')
      .updateOne(
        { eui: eui },
        { $set: { online: new Date() } },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
  },

  isExistByName: async function (name) {
    return (await Models.getItem(mongoose.model('Device'), { name: name, enabled: true }))
      ? true
      : false;
  },

  isExistByCode: async function (code) {
    return (await Models.getItem(mongoose.model('Device'), { code: code, enabled: true }))
      ? true
      : false;
  },

  isExistByEui: async function (eui) {
    return (await Models.getItem(mongoose.model('Device'), { eui: eui, enabled: true }))
      ? true
      : false;
  },

  addItemByEui: async function (eui) {
    let name = eui;
    for (let i = 0; i < 3; i++) {
      if (await this.isExistByName(name))
        name = `${eui}_${Math.random().toString(36).substr(2, 4)}`;
      else break;
    }

    const created = new Date();
    // const keyword = Texts.join([name, code, eui]);
    const body = {
      name: name,
      eui: eui,
      description: null,
      type: null,
      enabled: true,
      created: created,
      updated: created,
      createdBy: null,
      updatedBy: null,
      // keywordShort: keyword,
      // keyword: Texts.join([Dates.format(created, true), keyword]),
    };

    return this.parse(await Models.addItem(mongoose.model('Device'), body));
  },

  getItemByEui: async function (eui) {
    return this.parse(await Models.getItem(mongoose.model('Device'), { eui: eui, enabled: true }));
  },

  parse: function (model, isFlowEnabledChild = false, unsetItemRemoved = true, isLimit = false) {
    if (!model) {
      return null;
    }
    if (model.removed && unsetItemRemoved) {
      return null;
    }

    let newData = BaseService.parse(model, isLimit);
    if (newData.id || newData.name) {
      if (typeof model.code !== 'undefined') newData.code = model.code;

      if (!isLimit) {
        BaseService.mergeObject(this.populateFields, model, newData);
        BaseService.mergeObject(this.basicFields, model, newData);

        if (typeof model.action !== 'undefined') newData.action = model.action;

        if (newData.id || typeof model.name !== 'undefined')
          newData.isOnline = Networks.isOnline(model.online);

        if (typeof model.type !== 'undefined') {
          newData.type = DeviceTypeService.parse(model.type);
          if (typeof newData.type?.enabled !== 'undefined')
            if (isFlowEnabledChild && !newData.type?.enabled) newData.enabled = false;
        }

        if (typeof model.typeName !== 'undefined') newData.typeName = model.typeName;
        if (typeof model.typeCode !== 'undefined') newData.typeCode = model.typeCode;
      }
    }

    return newData;
  },

  objectToString: function (item) {
    return BaseService.objectToString(item, [...this.basicFields, ...this.populateFields, 'type']);
  },
};
