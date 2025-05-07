const { mongoose } = require('mongoose');

const { Networks, Texts, Dates } = require('@/helpers');

exports.Models = {
  isItemExist: async function (model, id = null, name = null, code = null, email = null) {
    if (!name && !code && !email) return false;

    let fields = {};
    if (id) {
      fields['_id'] = { $ne: id };
    }

    if (name || code || email) {
      fields['$or'] = [];

      if (name) {
        fields.$or.push({ ['name']: name });
      }

      if (code) {
        fields.$or.push({ ['code']: code });
      }

      if (email) {
        fields.$or.push({ ['email']: email });
      }

      const item = await model.findOne({ ...fields, removed: false });

      return item ? true : false;
    }

    return false;
  },

  //------------------------------  NAME
  isNameExist: async function (model, id, name = null) {
    if (!name) return false;

    let fields = {};
    if (id) {
      fields['_id'] = { $ne: id };
    }

    try {
      const item = await model.findOne({ ...fields, name: name, removed: false });
      return item ? true : false;
    } catch (ex) {}

    return false;
  },

  //------------------------------  CODE
  isCodeExist: async function (model, id, code) {
    if (!code) return false;

    let fields = {};
    if (id) {
      fields['_id'] = { $ne: id };
    }

    try {
      const item = await model.findOne({ ...fields, code: code, removed: false });
      return item ? true : false;
    } catch (ex) {}

    return false;
  },

  isExistItem: async function (model, id, values = {}) {
    let fields = {};
    if (id) {
      fields['_id'] = { $ne: id };
    }

    if (Object.keys(values).length > 0) {
      fields['$or'] = [];

      for (const key in values) {
        fields.$or.push({ [key]: values[key] });
      }
    }

    try {
      const item = await this.getItem(model, fields);
      return item ? true : false;
    } catch (ex) {}

    return false;
  },

  //------------------------------  EMAIL
  isEmailExist: async function (model, id, email) {
    if (!code) return false;

    let fields = {};
    if (id) {
      fields['_id'] = { $ne: id };
    }

    try {
      const item = await model.findOne({ ...fields, email: email, removed: false });
      return item ? true : false;
    } catch (ex) {}

    return false;
  },

  isBookstoreExist: async function (model, ids) {
    if (!ids) return false;

    const items = await model.find({ _id: { $in: ids }, removed: false });

    if (items.length != ids.length) return false;

    return true;
  },

  //------------------------------  Setting Key
  isSettingKeyExist: async function (model, id, settingKey) {
    if (!settingKey) return false;

    let fields = {};
    if (id) {
      fields['_id'] = { $ne: id };
    }

    try {
      const item = await model.findOne({ ...fields, settingKey: settingKey, removed: false });
      return item ? true : false;
    } catch (ex) {}

    return false;
  },

  //------------------------------  ITEM -----------------------------------
  addItem: async function (Model, body) {
    return await new Model({
      ...body,
    }).save();
  },
  setItem: async function (Model, id, body, populate = null) {
    return await Model.findOneAndUpdate({ _id: id, removed: false }, body, {
      new: true,
      runValidators: true,
    })
      .populate(populate)
      .exec();
  },
  getItems: async function (model, match = {}, populate = null) {
    if (populate) return await model.find({ ...match, removed: false });
    else return await model.find({ ...match, removed: false }).populate(populate);
  },

  getItem: async function (model, match = {}, populate = null) {
    if (populate) return await model.findOne({ ...match, removed: false }).populate(populate);
    else return await model.findOne({ ...match, removed: false });
  },

  getItemById: async function (model, id, populate = null) {
    return await this.getItem(model, { _id: id }, populate);
  },

  getItemByCode: async function (model, code, populate = null) {
    return await this.getItem(model, { code: code }, populate);
  },

  isExistIds: async function (model, ids) {
    if (!ids) {
      return '';
    }

    if (ids.length == 0) {
      return '';
    }

    try {
      const idsExist = await model
        .find({
          removed: false,
          _id: { $in: ids },
        })
        .exec();

      const result = await Promise.all(idsExist);
      if (result.length != ids.length) {
        return `${model.modelName} not exist`;
      }
    } catch (ex) {
      return `${model.modelName} not exist`;
    }

    return '';
  },

  // ----------------------------------- Get client by code  ----------------------------------------
  getClientInCenter: async function (clientCode, centerCode = null) {
    if (!clientCode) return null;

    let fields = {
      code: clientCode,
    };

    const model = mongoose.model('Client');
    const BookstoreModel = mongoose.model('Bookstore');
    const CenterModel = mongoose.model('Center');

    let joins = [];
    if (centerCode) {
      joins.push(
        {
          $lookup: {
            from: BookstoreModel.collection.name,
            localField: 'bookstore',
            foreignField: '_id',
            as: 'bookstoreInfo',
          },
        },
        {
          $unwind: {
            path: '$bookstoreInfo',
            preserveNullAndEmptyArrays: true,
          },
        },
        {
          $match: {
            'bookstoreInfo.removed': false,
          },
        },
        {
          $lookup: {
            from: CenterModel.collection.name,
            localField: 'bookstoreInfo.center',
            foreignField: '_id',
            as: 'centerInfo',
          },
        },
        {
          $unwind: {
            path: '$centerInfo',
            preserveNullAndEmptyArrays: true,
          },
        },
        {
          $match: {
            'centerInfo.code': centerCode,
            'centerInfo.removed': false,
          },
        }
      );
    }

    const pipeline = [
      {
        $match: {
          removed: false,
          ...fields,
        },
      },
      ...joins,
      {
        $project: {
          _id: 1,
          code: 1,
          enviroment: 1,
          bookstore: {
            _id: '$bookstoreInfo._id',
            code: '$bookstoreInfo.code',
            enable: '$bookstoreInfo.enable',
            center: {
              _id: '$centerInfo._id',
              code: '$centerInfo.code',
              enable: '$centerInfo.enable',
            },
          },
        },
      },
    ];

    const result = await model.aggregate(pipeline);

    return result.map((x) => this.parseClient(x));
  },

  //------------------------------  PARSE -----------------------------------
  parseBasic: function (model) {
    let newData = {};

    if (model.id) {
      newData.id = model.id;
    } else if (model._id) {
      newData.id = model._id;
    }

    if (typeof model.name !== 'undefined') {
      newData.name = model.name;
    }
    if (typeof model.email !== 'undefined') {
      newData.email = model.email;
    }

    if (newData.id || newData.name || newData.email) {
      if (typeof model.keyword !== 'undefined') {
        newData.keyword = model.keyword;
      }
      if (typeof model.enabled !== 'undefined') {
        newData.enabled = model.enabled;
      }
      if (typeof model.created !== 'undefined') {
        newData.created = model.created;
      }
      if (typeof model.updated !== 'undefined') {
        newData.updated = model.updated;
      }

      if (typeof model.createdBy !== 'undefined') {
        newData.createdBy = this.parseUser(model.createdBy);
      }

      if (typeof model.updatedBy !== 'undefined') {
        newData.updatedBy = this.parseUser(model.updatedBy);
      }
    }

    return newData;
  },

  parseDevice: function (model, isFlowEnabledChild = false, unsetItemRemoved = true) {
    if (!model) {
      return null;
    }
    if (model.removed && unsetItemRemoved) {
      return null;
    }

    let newData = this.parseBasic(model);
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
        newData.type = this.parseDeviceType(model.type);
        if (typeof newData.type?.enabled !== 'undefined') {
          if (isFlowEnabledChild && !newData.type?.enabled) {
            newData.enabled = false;
          }
        }
      }

      return newData;
    }

    return null;
  },

  parseDeviceType: function (model, isFlowEnabledChild = false, unsetItemRemoved = true) {
    if (!model) {
      return null;
    }
    if (model.removed && unsetItemRemoved) {
      return null;
    }

    let newData = this.parseBasic(model);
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

  parseEmployee: function (model, isFlowEnabledChild = false, unsetItemRemoved = true) {
    if (!model) {
      return null;
    }
    if (model.removed && unsetItemRemoved) {
      return null;
    }

    let newData = this.parseBasic(model);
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

      return newData;
    }

    return null;
  },

  parseTask: function (model, isFlowEnabledChild = false, unsetItemRemoved = true) {
    if (!model) {
      return null;
    }
    if (model.removed && unsetItemRemoved) {
      return null;
    }

    let newData = this.parseBasic(model);
    if (newData.id || newData.name) {
      if (typeof model.code !== 'undefined') {
        newData.code = model.code;
      }

      if (typeof model.docDate !== 'undefined') {
        newData.docDate = Dates.parse(model.docDate, true, false);
      }

      if (typeof model.complatedDate !== 'undefined') {
        newData.complatedDate = Dates.parse(model.complatedDate, false, false);
      }

      if (typeof model.status !== 'undefined') {
        newData.status = model.status;
      }

      if (typeof model.description !== 'undefined') {
        newData.description = model.description;
      }

      if (typeof model.items !== 'undefined') {
        newData.items = [];
        for (const taskItem of model.items) {
          let item = this.parseTaskItem(taskItem, true);
          if (item) {
            newData.items.push(item);
          }
        }
      }

      return newData;
    }

    return null;
  },

  parseTaskItem: function (model, isFlowEnabledChild = false, unsetItemRemoved = true) {
    if (!model) {
      return null;
    }
    if (model.removed && unsetItemRemoved) {
      return null;
    }

    let newData = this.parseBasic(model);
    if (newData.id) {
      if (typeof model.total !== 'undefined') {
        newData.total = model.total;
      }

      if (typeof model.startDate !== 'undefined') {
        newData.startDate = Dates.parse(model.startDate, false, false);
      }

      if (typeof model.completedDate !== 'undefined') {
        newData.completedDate = Dates.parse(model.completedDate, false, false);
      }

      if (typeof model.description !== 'undefined') {
        newData.description = model.description;
      }

      if (typeof model.status !== 'undefined') {
        newData.status = model.status;
      }

      if (typeof model.workers !== 'undefined') {
        newData.workers = [];
        for (const worker of model.workers) {
          let item = this.parseWorker(worker, true);
          if (item) {
            newData.workers.push(item);
          }
        }
      }

      if (typeof model.device !== 'undefined') {
        newData.device = this.parseDevice(model.device);
        if (typeof newData.device?.enabled !== 'undefined') {
          if (isFlowEnabledChild && !newData.device?.enabled) {
            newData.enabled = false;
          }
        }
      }

      return newData;
    }

    return null;
  },

  parseWorker: function (model, isFlowEnabledChild = false, unsetItemRemoved = true) {
    if (!model) {
      return null;
    }
    if (model.removed && unsetItemRemoved) {
      return null;
    }

    let newData = this.parseBasic(model);
    if (newData.id) {
      if (typeof model.total !== 'undefined') {
        newData.total = model.total;
      }

      if (typeof model.startDate !== 'undefined') {
        newData.startDate = Dates.parse(model.startDate, false, false);
      }

      if (typeof model.endDate !== 'undefined') {
        newData.endDate = Dates.parse(model.endDate, false, false);
      }

      if (typeof model.description !== 'undefined') {
        newData.description = model.description;
      }

      if (typeof model.employee !== 'undefined') {
        newData.employee = this.parseEmployee(model.employee);
        if (typeof newData.employee?.enabled !== 'undefined') {
          if (isFlowEnabledChild && !newData.employee?.enabled) {
            newData.enabled = false;
          }
        }
      }

      return newData;
    }

    return null;
  },

  parseTaskItemEvent: function (model, isFlowEnabledChild = false, unsetItemRemoved = true) {
    if (!model) {
      return null;
    }
    if (model.removed && unsetItemRemoved) {
      return null;
    }

    let newData = this.parseBasic(model);
    if (newData.id) {
      if (typeof model.counting !== 'undefined') {
        newData.counting = model.counting;
      }

      if (typeof model.item !== 'undefined') {
        newData.item = this.parseDevice(model.item);
        if (typeof newData.item?.enabled !== 'undefined') {
          if (isFlowEnabledChild && !newData.item?.enabled) {
            newData.item = false;
          }
        }
      }

      if (typeof model.worker !== 'undefined') {
        newData.worker = this.parseDevice(model.worker);
        if (typeof newData.worker?.enabled !== 'undefined') {
          if (isFlowEnabledChild && !newData.worker?.enabled) {
            newData.worker = false;
          }
        }
      }

      return newData;
    }

    return null;
  },

  parseCenter: function (model) {
    if (!model) {
      return null;
    }
    if (model.removed) {
      return null;
    }

    let newData = this.parseBasic(model);
    if (newData.id || newData.name) {
      if (typeof model.code !== 'undefined') {
        newData.code = model.code;
      }

      return newData;
    }

    return null;
  },

  parseBookstore: function (model, isFlowEnabledChild = false, unsetItemRemoved = true) {
    if (!model) {
      return null;
    }
    if (model.removed && unsetItemRemoved) {
      return null;
    }

    let newData = this.parseBasic(model);
    if (newData.id || newData.name) {
      if (typeof model.code !== 'undefined') {
        newData.code = model.code;
      }

      if (typeof model.center !== 'undefined') {
        newData.center = this.parseCenter(model.center);
        if (typeof newData.center?.enabled !== 'undefined') {
          if (isFlowEnabledChild && !newData.center?.enabled) {
            newData.enabled = false;
          }
        }
      }

      return newData;
    }

    return null;
  },

  parseRole: function (model, isFlowEnabledChild = false, unsetItemRemoved = true) {
    if (!model) {
      return null;
    }
    if (model.removed && unsetItemRemoved) {
      return null;
    }

    let newData = this.parseBasic(model);
    if (newData.id || newData.name) {
      if (typeof model.code !== 'undefined') {
        newData.code = model.code;
      }
      if (typeof model.isShowFhubTv !== 'undefined') {
        newData.isShowFhubTv = model.isShowFhubTv;
      }
      if (typeof model.isFhubTvEditer !== 'undefined') {
        newData.isFhubTvEditer = model.isFhubTvEditer;
      }
      if (typeof model.isShowAutoTv !== 'undefined') {
        newData.isShowAutoTv = model.isShowAutoTv;
      }
      if (typeof model.isClientGroupEditer !== 'undefined') {
        newData.isClientGroupEditer = model.isClientGroupEditer;
      }
      if (typeof model.isClientEditer !== 'undefined') {
        newData.isClientEditer = model.isClientEditer;
      }
      if (typeof model.isVideoEditer !== 'undefined') {
        newData.isVideoEditer = model.isVideoEditer;
      }

      if (typeof model.centers !== 'undefined') {
        newData.centers = [];
        for (const center of model.centers) {
          let item = this.parseCenter(center, true);
          if (item) {
            newData.centers.push(item);
          }
        }
      }

      if (typeof model.bookstores !== 'undefined') {
        newData.bookstores = [];
        for (const bookstore of model.bookstores) {
          let item = this.parseBookstore(bookstore, true);
          if (item) {
            newData.bookstores.push(item);
          }
        }
      }

      return newData;
    }

    return null;
  },

  parseUser: function (model, isFlowEnabledChild = false, unsetItemRemoved = true) {
    if (!model) {
      return null;
    }
    if (model.removed && unsetItemRemoved) {
      return null;
    }

    let newData = this.parseBasic(model);
    if (newData.id || newData.email) {
      if (typeof model.photo !== 'undefined') {
        newData.photo = model.photo;
      }
      if (typeof model.password !== 'undefined') {
        newData.password = model.password;
      }
      if (typeof model.isAdmin !== 'undefined') {
        newData.isAdmin = model.isAdmin;
      }

      if (typeof model.roles !== 'undefined') {
        newData.roles = [];
        for (const role of model.roles) {
          let item = this.parseRole(role, true);
          if (item) {
            newData.roles.push(item);
          }
        }
      }

      return newData;
    }

    return null;
  },

  parseSetting: function (model, isFlowEnabledChild = false, unsetItemRemoved = true) {
    if (!model) {
      return null;
    }
    if (model.removed && unsetItemRemoved) {
      return null;
    }

    let newData = this.parseBasic(model);
    if (newData.id) {
      if (typeof model.settingKey !== 'undefined') {
        newData.settingKey = model.settingKey;
      }
      if (typeof model.valueType !== 'undefined') {
        newData.valueType = model.valueType;
      }
      if (typeof model.settingValue !== 'undefined') {
        newData.settingValue = model.settingValue;
      }

      return newData;
    }

    return null;
  },

  parseLog: function (model, isFlowEnabledChild = false) {
    if (!model) {
      return null;
    }
    if (model.removed) {
      return null;
    }

    let newData = this.parseBasic(model);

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
            let setting = this.parseSetting(model.Setting, isFlowEnabledChild, false);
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
        case 'Setting':
          return `${model.settingKey ?? ''} | ${model.valueType ?? ''} | ${
            model.settingValue ?? ''
          } | ${model.enabled}`;
      }
    }

    return '';
  },
  getFilters: function (filter) {
    let rs = {};

    if (filter?.length)
      for (const item of filter) {
        if (item.path)
          rs = {
            ...rs,
            ...this.getFilter(
              item.value,
              item.path.split(',').map((x) => x.trim()),
              item.type
            ),
          };
      }

    return rs;
  },

  getFilter: function (value, fields = [], type = '') {
    let rs = {};

    let valueStr = '';
    let keywords = [];

    if (typeof value === 'string') {
      valueStr = value = Texts.parser(value);
      keywords = valueStr.split(',').map((x) => x.trim());
    } else if (typeof value === 'number') {
      valueStr = value;
    }

    if ((!value && value != 0) || !fields) {
      return rs;
    }

    for (let field of fields) {
      field = Texts.parser(field);

      if (type)
        switch (type) {
          case 'date':
            if (value.length == 1 || !value[1]) value[1] = value[0];

            rs[field] = {
              $gte: Dates.parse(value[0], true),
              $lt: Dates.parse(value[1], false, true),
            };
            continue;
          case 'boolean':
            if (value == 'Active') rs[field] = true;
            else if (value == 'Deactive') rs[field] = false;
            continue;
          case 'dropdown':
            if (typeof value === 'boolen') {
              rs[field] = value;
            } else {
              if (field.endsWith('_id')) rs[field] = this.parseObjectId(valueStr);
              else rs[field] = valueStr;
            }
            continue;
          case 'equal':
            if (field.endsWith('_id')) rs[field] = this.parseObjectId(valueStr);
            else rs[field] = valueStr;
            continue;
          default:
            if (valueStr) rs[field] = { $regex: new RegExp(valueStr, 'i') };
            continue;
        }

      if (valueStr && (field.endsWith('keyword') || field.endsWith('keywordShort'))) {
        if (typeof rs.$or == 'undefined') rs.$or = [];

        const strSplit = valueStr.split(',').map((x) => x.trim());
        if (strSplit.length == 1) {
          rs.$or.push({ [field]: { $regex: new RegExp(valueStr, 'i') } });
        } else {
          let strs = [];
          for (const str of strSplit) {
            if (str.trim()) {
              rs.$or.push({ [field]: { $regex: new RegExp(str, 'i') } });
              // strs.push({ [field]: { $regex: new RegExp(Texts.normalize(str), 'i') } });
            }
          }
          if (strs.length) rs.$or.push({ $and: strs });
        }
        continue;
      }

      if (field == 'isAdmin') {
        let isAdmin = keywords.includes('admin');
        let isNotAdmin = keywords.includes('user');

        if (!(isAdmin && isNotAdmin)) {
          if (isAdmin) {
            rs['isAdmin'] = true;
            // rs.$or.push({ ['isAdmin']: true });
            valueStr = valueStr.replaceAll('admin', '');
          }

          if (isNotAdmin) {
            rs['isAdmin'] = false;
            // rs.$or.push({ ['isAdmin']: false });
            valueStr = valueStr.replaceAll('user', '');
          }
        }
        continue;
      }

      if (field == 'network') {
        let isSearchOnline = keywords.includes('online');
        let isSearchOffline = keywords.includes('offline');

        if (!(isSearchOnline && isSearchOffline)) {
          let onlineDate = Networks.onlineDate();

          if (isSearchOnline) {
            rs['online'] = { $gt: onlineDate };
            // rs.$or.push({ ['online']: { $gt: onlineDate } });
            valueStr = valueStr.replaceAll('online', '');
          }

          if (isSearchOffline) {
            rs['online'] = { $lt: onlineDate };
            // rs.$or.push({ ['online']: { $lt: onlineDate } });
            valueStr = valueStr.replaceAll('offline', '');
          }
        }
        continue;
      }

      if (field == 'expiredDate') {
        let isSearchValid = keywords.includes('valid');
        let isSearchExpired = keywords.includes('expired');

        if (!(isSearchValid && isSearchExpired)) {
          let now = new Date();

          if (isSearchValid) {
            if (typeof rs.$or == 'undefined') rs.$or = [];

            rs.$or.push({ $and: [{ ['expiredDate']: null }, { ['expiredDate']: { $gt: now } }] });

            // rs.$or.push({ ['expiredDate']: null});
            // rs.$or.push({ ['expiredDate']: { $gt: now } });
            valueStr = valueStr.replaceAll('valid', '');
          }

          if (isSearchExpired) {
            rs['expiredDate'] = { $lt: now };
            // rs.$or.push({ ['expiredDate']: { $lt: now } });
            valueStr = valueStr.replaceAll('expired', '');
          }
        }
        continue;
      }

      if (typeof rs.$or == 'undefined') rs.$or = [];

      rs.$or.push({ [field]: { $regex: new RegExp(valueStr, 'i') } });
    }

    return rs;
  },

  getSorts: function (sortBy, sortValue) {
    const typeDates = ['created', 'updated'];

    if (typeDates.includes(sortBy)) return [{ $sort: { [sortBy]: sortValue } }];

    return [{ $sort: { [sortBy]: sortValue, created: -1 } }];
  },

  parseVolume: function (value) {
    if (typeof value !== 'number') {
      value = parseInt(value);
      if (isNaN(value)) {
        return 10;
      }
    }

    if (value > 100) {
      value = 100;
    } else if (value < 0) {
      value = 0;
    }

    return value;
  },

  parseScale: function (value) {
    if (typeof value !== 'number') {
      value = parseFloat(value);
      if (isNaN(value)) {
        return 100;
      }
    }

    if (value > 200) {
      value = 200;
    } else if (value < 50) {
      value = 50;
    }

    return value;
  },

  parsePriority: function (value) {
    if (typeof value !== 'number') {
      value = parseInt(value);
      if (isNaN(value)) {
        return 100;
      }
    }

    return value;
  },

  parseObjectId(id) {
    const { ObjectId } = require('mongodb');
    return new ObjectId(id);
  },

  validateVideoUrl(url) {
    if (!url) return false;

    if (!url.endsWith('.mp4')) return false;

    let allowPrefixUrls = ['https://fhub-media.hn.ss.bfcplatform.vn'];
    if (process.env.ALLOW_VIDEO_URLS) allowPrefixUrls = process.env.ALLOW_VIDEO_URLS.split(',');

    return allowPrefixUrls.some((prefix) => url.startsWith(prefix));
  },

  parseSortBy(sortBy = 'sortBy') {
    switch (sortBy) {
      case 'createdBy':
        return 'createdBy.name';
      case 'updatedBy':
        return 'updatedBy.name';
      case 'isOnline':
        return 'online';
      case 'center':
        return 'centerInfo.name';
    }

    return sortBy;
  },
};
