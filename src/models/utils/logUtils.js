const mongoose = require('mongoose');
const { Dates, Texts } = require('@/helpers');
const { Models } = require('@/models/utils/models');

const { BaseUtils } = require('./baseUtils');
const { SettingUtils } = require('./settingUtils');

exports.LogUtils = {
  log: async function (ids, model, action, value, createdBy = null) {
    if (!(ids?.length || 0)) return;

    const now = new Date();
    const Model = mongoose.model('Log');
    try {
      const keyword = Texts.join([model, action, value]);
      let body = {
        model: model,
        action: action,
        value: value,
        created: now,
        createdBy: createdBy,
        keywordShort: keyword,
        keyword: Texts.join([Dates.format(now, true), keyword]),
      };

      for (const model_id of ids) {
        body['Task'] =
          body['TaskItem'] =
          body['Worker'] =
          body['Device'] =
          body['DeviceType'] =
          body['Employee'] =
          body['Role'] =
          body['User'] =
          body['Setting'] =
            null;
        body[model] = model_id;

        await Models.addItem(Model, body);
      }
    } catch (err) {
      console.log(`addLog error : ${err}`);
    }
  },

  parse: function (model, isFlowEnabledChild = false) {
    if (!model) {
      return null;
    }
    if (model.removed) {
      return null;
    }

    let newData = BaseUtils.parse(model);

    if (typeof model.model !== 'undefined') {
      newData.model = model.model;
    }
    if (typeof model.model_id !== 'undefined') {
      newData.model_id = model.model_id;
    }

    if (newData.id || newData.model_id) {
      if (typeof model.action !== 'undefined') {
        newData.action = model.action;
      }
      if (typeof model.value !== 'undefined') {
        newData.value = model.value;
      }

      switch (model.model) {
        case 'Setting':
          if (typeof model.Setting === 'object') {
            let setting = SettingUtils.parse(model.Setting, isFlowEnabledChild, false);
            newData.modelDetail = `${setting.settingKey} | ${setting.valueType} | ${setting.settingValue} | ${setting.enabled}`;
          }
          break;
      }

      return newData;
    }

    return null;
  },

  parseLogDetail: function (modelName, model) {
    if (typeof model === 'object') {
      switch (modelName) {
        case 'FhubTv':
          return `${model.name ?? ''} | ${model.serial ?? ''}`;
        case 'Setting':
          return `${model.settingKey ?? ''} | ${model.valueType ?? ''} | ${
            model.settingValue ?? ''
          } | ${model.enabled}`;
      }
    }

    return '';
  },
};
