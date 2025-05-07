const mongoose = require('mongoose');
const { Models } = require('./models');
const { Networks, Texts, Dates } = require('@/helpers');

const { BaseUtils } = require('./baseUtils');
const { DeviceTypeUtils } = require('./deviceTypeUtils');

exports.DeviceUtils = {
  basicFields: ['info', 'description'],
  populateFields: ['name', 'code', 'eui', 'online'],

  getLookup: function (alias = '') {
    if (alias)
      return [
        ...BaseUtils.getLookup(mongoose.model('Device'), alias),
        ...DeviceTypeUtils.getLookup(`${alias}.type`),
      ];

    return [...DeviceTypeUtils.getLookup(`type`)];
  },

  getFilterResultProject: function (alias = '') {
    return {
      ...BaseUtils.getResultProjectObjects(alias, false, [
        '_id',
        ...this.basicFields,
        ...this.populateFields,
      ]),
      type: {
        ...BaseUtils.getResultProjectObjects('$type', false, [
          '_id',
          ...DeviceTypeUtils.populateFields,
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

  getPopulate: function (path = 'device') {
    return [
      {
        path: path,
        select: `${this.populateFields.join(' ')} ${BaseUtils.populateFields.join(' ')}`,
        populate: this.getPopulates(),
      },
    ];
  },

  getPopulates: function () {
    return DeviceTypeUtils.getPopulate('type');
  },

  keepAlive: async function (eui) {
    const Model = mongoose.model('Device');

    const body = {
      online: new Date(),
    };

    await Model.updateOne(
      { eui: eui },
      { $set: body },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  },

  isExistByCode: async function (code) {
    const Model = mongoose.model('Device');
    return (await Models.getItem(Model, { code: code, enabled: true })) ? true : false;
  },

  isExistByEui: async function (eui) {
    const Model = mongoose.model('Device');
    return (await Models.getItem(Model, { eui: eui, enabled: true })) ? true : false;
  },

  addItemByEui: async function (eui) {
    let name = eui;
    let code = eui;
    for (let i = 0; i < 3; i++) {
      if (await this.isExistByCode(code))
        code = `${eui}_${Math.random().toString(36).substr(2, 4)}`;
      else break;
    }

    const created = new Date();
    const keyword = Texts.join([name, code, eui]);
    const body = {
      name: name,
      code: code,
      eui: eui,
      description: null,
      type: null,
      enabled: true,
      created: created,
      updated: created,
      createdBy: null,
      updatedBy: null,
      keywordShort: keyword,
      keyword: Texts.join([Dates.format(created, true), keyword]),
    };

    const Model = mongoose.model('Device');
    return this.parse(await Models.addItem(Model, body));
  },

  getItemByEui: async function (eui) {
    const Model = mongoose.model('Device');
    return this.parse(await Models.getItem(Model, { eui: eui, enabled: true }));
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
      if (typeof model.eui !== 'undefined') {
        newData.eui = model.eui;
      }
      if (typeof model.info !== 'undefined') {
        newData.info = model.info;
      }
      if (typeof model.action !== 'undefined') {
        newData.action = model.action;
      }

      if (newData.id || typeof model.name !== 'undefined') {
        newData.isOnline = Networks.isOnline(model.online);
      }

      if (typeof model.type !== 'undefined') {
        newData.type = DeviceTypeUtils.parse(model.type);
        if (typeof newData.type?.enabled !== 'undefined') {
          if (isFlowEnabledChild && !newData.type?.enabled) {
            newData.enabled = false;
          }
        }
      }

      if (typeof model.typeName !== 'undefined') {
        newData.typeName = model.typeName;
      }
      if (typeof model.typeCode !== 'undefined') {
        newData.typeCode = model.typeCode;
      }

      return newData;
    }

    return null;
  },
};
