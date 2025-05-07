const mongoose = require('mongoose');

exports.BaseUtils = {
  basicFields: ['name'],
  populateFields: ['enabled', 'removed'],
  dateFields: ['created', 'updated'],

  getSchema: function (keys = []) {
    const rs = {
      removed: { type: Boolean, default: false, index: true },
      enabled: { type: Boolean, default: true, index: true },
      keyword: { type: String, index: true },
      keywordShort: { type: String, index: true },
      created: { type: Date, default: Date.now, index: true },
      updated: { type: Date, default: Date.now, index: true },
      createdBy: { type: mongoose.Schema.ObjectId, ref: 'User' },
      updatedBy: { type: mongoose.Schema.ObjectId, ref: 'User' },
    };

    if (keys.length === 0) return rs;

    return keys.reduce((filtered, key) => {
      if (key in rs) filtered[key] = rs[key];

      return filtered;
    }, {});
  },

  getSchemaIndex: function (keys = []) {
    const rs = {
      removed: [{ removed: -1 }, { removed: 1, created: -1 }, { removed: -1, created: -1 }],
      enabled: [{ enabled: -1 }, { enabled: 1, created: -1 }, { enabled: -1, created: -1 }],
      keyword: [{ keyword: -1 }, { keyword: 1, created: -1 }, { keyword: -1, created: -1 }],
      keywordShort: [
        { keywordShort: -1 },
        { keywordShort: 1, created: -1 },
        { keywordShort: -1, created: -1 },
      ],
      created: [{ created: -1 }],
      updated: [{ updated: -1 }, { updated: 1, created: -1 }, { updated: -1, created: -1 }],
      createdBy: [{ createdBy: -1 }, { createdBy: 1, created: -1 }, { createdBy: -1, created: -1 }],
      updatedBy: [{ updatedBy: -1 }, { updatedBy: 1, created: -1 }, { updatedBy: -1, created: -1 }],
    };

    if (keys.length === 0) return Object.values(rs).flat();

    return keys.reduce((acc, key) => {
      if (key in rs) acc.push(...rs[key]);
      else acc.push(...[{ [key]: -1 }, { [key]: 1, created: -1 }, { [key]: -1, created: -1 }]);

      return acc;
    }, []);
  },

  parseAlias: function (alias = '', key = '', isFirst = false) {
    if (alias == '$') {
      if (isFirst) return { $first: `$${key}` };
      else return `$${key}`;
    } else return alias ? `${alias}.${key}` : 1;
  },

  getResultProjectObjects: function (
    alias = '',
    isFirst = false,
    list = ['_id', ...this.populateFields]
  ) {
    return list.reduce((acc, key) => {
      acc[key] = this.parseAlias(alias, key, isFirst);

      return acc;
    }, {});
  },
  getLookup: function (Model, alias = '') {
    return [
      {
        $lookup: {
          from: Model.collection.name,
          localField: `${alias}`,
          foreignField: '_id',
          as: `${alias}`,
        },
      },
      {
        $unwind: {
          path: `$${alias}`,
          preserveNullAndEmptyArrays: true,
        },
      },
    ];
  },

  getFilterLookup: function (alias = '') {
    return [
      ...this.getLookup(mongoose.model('User'), `${alias ? alias + '.' : ''}createdBy`),
      ...this.getLookup(mongoose.model('User'), `${alias ? alias + '.' : ''}updatedBy`),
    ];
  },

  getFilterResultProject: function () {
    return {
      ...this.getResultProjectObjects('', false, [
        '_id',
        ...this.populateFields,
        ...this.dateFields,
      ]),
      createdBy: {
        ...this.getResultProjectObjects('$createdBy', false, [
          '_id',
          ...this.basicFields,
          ...this.populateFields,
        ]),
      },
      updatedBy: {
        ...this.getResultProjectObjects('$updatedBy', false, [
          '_id',
          ...this.basicFields,
          ...this.populateFields,
        ]),
      },
    };
  },

  getPopulate: function () {
    return [
      {
        path: 'createdBy updatedBy',
        select: `_id ${this.basicFields.join(' ')} ${this.populateFields.join(' ')}`,
      },
    ];
  },

  getFilterSkip: function (skip, limit) {
    return [
      {
        $skip: skip,
      },
      {
        $limit: limit,
      },
    ];
  },

  getFilterCount: function () {
    return [
      {
        $group: {
          _id: '$_id',
        },
      },
      {
        $count: 'totalCount',
      },
    ];
  },

  parse: function (model) {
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
  parseUser: function (model, isFlowEnabledChild = false, unsetItemRemoved = true) {
    if (!model) {
      return null;
    }
    if (model.removed && unsetItemRemoved) {
      return null;
    }

    let newData = this.parse(model);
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

  parseRole: function (model, isFlowEnabledChild = false, unsetItemRemoved = true) {
    if (!model) {
      return null;
    }
    if (model.removed && unsetItemRemoved) {
      return null;
    }

    let newData = this.parse(model);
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

      // if (typeof model.centers !== 'undefined') {
      //   newData.centers = [];
      //   for (const center of model.centers) {
      //     let item = this.parseCenter(center, true);
      //     if (item) {
      //       newData.centers.push(item);
      //     }
      //   }
      // }

      // if (typeof model.bookstores !== 'undefined') {
      //   newData.bookstores = [];
      //   for (const bookstore of model.bookstores) {
      //     let item = this.parseBookstore(bookstore, true);
      //     if (item) {
      //       newData.bookstores.push(item);
      //     }
      //   }
      // }

      return newData;
    }

    return null;
  },
};
