// const { mongoose } = require('mongoose');

const { cloneDeepWith } = require('lodash');
const { Networks, Texts, Dates } = require('@/helpers');

exports.Models = {
  // isItemExist: async function (model, id = null, name = null, code = null, email = null) {
  //   if (!name && !code && !email) return false;

  //   let fields = {};
  //   if (id) {
  //     fields['_id'] = { $ne: id };
  //   }

  //   if (name || code || email) {
  //     fields['$or'] = [];

  //     if (name) {
  //       fields.$or.push({ ['name']: name });
  //     }

  //     if (code) {
  //       fields.$or.push({ ['code']: code });
  //     }

  //     if (email) {
  //       fields.$or.push({ ['email']: email });
  //     }

  //     const item = await model.findOne({ ...fields, removed: false });

  //     return item ? true : false;
  //   }

  //   return false;
  // },

  isItemExist: async function (model, id, values = {}) {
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

  //------------------------------  ITEM -----------------------------------
  addItem: async function (Model, body) {
    return await new Model({
      ...body,
    }).save();
  },
  setItem: async function (Model, match, body, populate = null) {
    return await Model.findOneAndUpdate({ ...match, removed: false }, body, {
      new: true,
      runValidators: true,
    })
      .populate(populate)
      .exec();
  },
  getItems: async function (model, match = {}, sort = {}, populate = null) {
    if (populate) return await model.find({ ...match, removed: false }).sort(sort);
    else
      return await model
        .find({ ...match, removed: false })
        .populate(populate)
        .sort(sort);
  },

  getItem: async function (model, match = {}, populate = null) {
    if (populate) return await model.findOne({ ...match, removed: false }).populate(populate);
    else return await model.findOne({ ...match, removed: false });
  },

  getItemById: async function (model, id, populate = null) {
    return await this.getItem(model, { _id: id }, populate);
  },

  setItemById: async function (model, id, body, populate = null) {
    return await this.setItem(model, { _id: id }, body, populate);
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

  setVersion: async function (model, id, parentId, body = {}) {
    let hasValue = false;
    for (const key in body) {
      if (body[key] != null && typeof body[key] !== undefined) {
        hasValue = true;
        break;
      }
    }
    if (!hasValue) return null;

    let item = null;
    if (id) {
      item = await this.getItemById(model, id);

      // Nếu item không thay đổi thì trả về id cũ
      if (item) {
        let unchanged = true;
        for (const key in body) {
          if (item[key] !== body[key]) {
            unchanged = false;
            break;
          }
        }
        if (unchanged) return id;
      }
    }

    // Tìm item thỏa giá trị đang cần
    const oldItem = await this.getItem(model, {
      ...body,
      parent: parentId,
    });

    // thay thế item giống giá trị cần
    if (oldItem) return oldItem._id;

    // nếu item lấy bởi Id chưa sử dụng thì cập nhật lại giá trị
    if (item && !item.isUsed) {
      for (const key in body) {
        item[key] = body[key];
      }
      item.save();
      return item._id;
    }

    // tìm item chưa sử dụng
    item = await this.getItem(model, {
      parent: parentId,
      isUsed: false,
    });
    if (item) {
      for (const key in body) {
        item[key] = body[key];
      }
      item.save();
      return item._id;
    }

    // tạo item mới
    item = await this.addItem(model, {
      ...body,
      parent: parentId,
    });
    return item._id;
  },

  setUsed: async function (model, id) {
    if (!id) return false;

    await this.setItem(model, { _id: id, isUsed: false }, { isUsed: true });

    return true;
  },

  //------------------------------  FILTER -----------------------------------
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
          case 'datetime':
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
            else if (['workerTotal'].includes(field) && Texts.isNumber(valueStr))
              rs[field] = Texts.parseInt(valueStr);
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

  parseObjectId(id) {
    if (!id) return null;

    const { ObjectId } = require('mongodb');
    return new ObjectId(id);
  },

  parseSortBy(sortBy = 'sortBy') {
    switch (sortBy) {
      case 'createdBy':
        return 'createdBy.name';
      case 'updatedBy':
        return 'updatedBy.name';
      case 'isOnline':
        return 'online';
    }

    return sortBy;
  },

  clone: function (obj) {
    return cloneDeepWith(obj, (value) => {
      if (value instanceof Date) {
        return new Date(value.getTime());
      }
      return undefined;
    });
  },
};
