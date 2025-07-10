const mongoose = require('mongoose');

const { BaseService } = require('./baseService');
const { RoleService } = require('./roleService');
const { DepartmentService } = require('./departmentService');

const { Texts } = require('@/helpers');
const axios = require('axios');

const bcrypt = require('bcryptjs');
const { generate: uniqueId } = require('shortid');

exports.UserService = {
  basicFields: [],
  populateFields: ['username', 'email', 'name', 'photo', 'isAdmin'],

  adminRole: '/bookwebstore-admin',
  roles: {
    '/bookwebstore-editor': '_EDITOR',
    '/bookwebstore-editor-device': '_EDITOR_DEVICE',
    '/bookwebstore-editor-video': '_EDITOR_VIDEO',
    '/bookwebstore-readonly': '_READONLY',
  },
  centers: {
    'Trung tâm Thương Mại Điện Tử': 'TMDT',
    'Trung tâm công nghệ thông tin': 'TTCN',
    'Văn phòng công ty': 'VPCT',
    TTPN: 'TTPN',
    TTGD: 'TTGD',
    TTHN: 'TTHN',
    TTNH: 'TTNH',
    TTXT: 'TTXT',
    XNIN: 'XNIN',
  },

  getLookup: function (alias = '') {
    if (alias)
      return [
        ...BaseService.getLookup(mongoose.model('User'), alias),
        ...RoleService.getLookup(`${alias}.roles`, false),
        ...DepartmentService.getLookup(`${alias}.department`),
      ];

    return [...RoleService.getLookup(`roles`, false), ...DepartmentService.getLookup(`department`)];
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
      roles: {
        $map: {
          input: '$roles',
          as: 'role',
          in: {
            ...BaseService.getResultProjectObjects('$$role', false, [
              '_id',
              ...RoleService.populateFields,
              ...BaseService.populateFields,
            ]),
          },
        },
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

  getPopulate: function (path = 'user') {
    return [
      {
        path: path,
        select: `${this.populateFields.join(' ')} ${BaseService.populateFields.join(' ')}`,
        populate: this.getPopulates(),
      },
    ];
  },

  getPopulates: function (isShowBasicFields = false) {
    return [
      ...DepartmentService.getPopulate('department'),
      ...RoleService.getPopulate('roles', isShowBasicFields),
    ];
  },

  parse: function (model, isFlowEnabledChild = false, unsetItemRemoved = true, isLimit = false) {
    let newData = BaseService.parseUser(model, isFlowEnabledChild, unsetItemRemoved, isLimit);

    if (newData.id || newData.email || newData.username) {
      if (!isLimit) {
        if (typeof model.roles !== 'undefined') {
          newData.roles = [];
          for (const role of model.roles) {
            let item = RoleService.parse(role, true, false, isLimit);
            if (item) {
              newData.roles.push(item);
            }
          }
        }

        if (typeof model.department !== 'undefined') {
          newData.department = DepartmentService.parse(model.department, true, false, isLimit);
          if (typeof newData.department?.enabled !== 'undefined')
            if (isFlowEnabledChild && !newData.type?.enabled) newData.enabled = false;
        }
      }
    }

    return newData;
  },

  validatePassword: function (password, require = false) {
    if (!password && require) return "Password can't empty";

    if (password) {
      if (password.length < 6) return 'The password needs to be at least 6 characters long.';
    }

    if (password != Texts.normalizePassword(password)) return 'Password invalid';

    return '';
  },

  updatePassword: async function (id, password) {
    const msg = this.validatePassword(password);
    if (msg) return msg;

    // -------------------Update Password-------------------
    const salt = uniqueId();
    const passwordHash = bcrypt.hashSync(salt + password);
    const UserPasswordData = {
      password: passwordHash,
      salt: salt,
    };

    const Model = mongoose.model('UserPassword');
    const result = await Model.findOneAndUpdate(
      { user: id, removed: false },
      { $set: UserPasswordData },
      {
        new: true, // return the new result instead of the old one
      }
    ).exec();

    if (!result) return 'Change password failed';

    return '';
  },

  createPassword: async function (id, password) {
    const msg = this.validatePassword(password, true);
    if (msg) return msg;

    // check user id
    const itemUser = await mongoose.model('User').findOne({
      _id: id,
    });

    if (!itemUser) return 'User not exist';

    // -------------------Create Password-------------------
    const salt = uniqueId();
    const passwordHash = bcrypt.hashSync(salt + password);

    const body = {
      password: passwordHash,
      emailVerified: true,
      salt: salt,
      user: id,
    };

    const result = await new mongoose.model('UserPassword')({
      ...body,
    }).save();

    if (!result) return 'Create password failed';

    return '';
  },

  getUserById: async function (id) {
    const UserModel = mongoose.model('User');
    const RoleModel = mongoose.model('Role');

    const result = await UserModel.aggregate([
      {
        $match: {
          _id: id,
          removed: false,
          enabled: true,
        },
      },
      {
        $lookup: {
          from: RoleModel.collection.name,
          localField: 'roles',
          foreignField: '_id',
          as: 'roleInfo',
        },
      },
      {
        $unwind: {
          path: '$roleInfo',
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $group: {
          _id: '$_id',
          enabled: { $first: '$enabled' },
          username: { $first: '$username' },
          email: { $first: '$email' },
          name: { $first: '$name' },
          surname: { $first: '$surname' },
          created: { $first: '$created' },
          keyword: { $first: '$keyword' },
          isAdmin: { $first: '$isAdmin' },
        },
      },
    ]);

    return result;
  },

  updateUserFromSSO: async function (email, name, groups, ou) {
    const Model = mongoose.model('User');
    const RoleModel = mongoose.model('Role');

    // validate user
    let user = await Model.findOne({ email: email, removed: false });

    let enabled = true;
    let isAdmin = false;

    if ((groups || []).length > 0) isAdmin = groups.includes(this.adminRole);

    let roleIds = [];

    if (!isAdmin) {
      let ou_code = this.centers[ou];
      if (ou_code && groups) {
        let filters = { $or: [] };

        for (let group of groups) {
          let role = this.roles[group];
          if (role) filters.$or.push({ code: `${ou_code}${role}` });
        }

        if (filters.$or.length > 0) {
          let _roles = await RoleModel.find({ ...filters, removed: false, enabled: true });
          if (_roles.length) roleIds = _roles.map((role) => role._id);
        }
      }

      if (roleIds.length == 0) enabled = false;
    }

    const now = new Date();
    // const keyword = Texts.join([email, name]);
    // Create User
    if (!user) {
      if (!enabled) return false;

      const body = {
        username: email,
        email: email,
        name: name,
        isAdmin: isAdmin,
        roles: roleIds,
        enabled: enabled,
        created: now,
        updated: now,
        createdBy: null,
        updatedBy: null,
        // keywordShort: keyword,
        // keyword: Texts.join([Dates.format(now, true), keyword]),
      };
      const result = await new Model({
        ...body,
      }).save();

      if (result) {
        await this.createPassword(result._id, Math.random().toString(36).substr(2, 12));
      }
    } else {
      if (!user.enabled && !enabled) return false;

      const body = {
        name: name,
        isAdmin: isAdmin,
        enabled: enabled,
        roles: roleIds,
        // keywordShort: keyword,
        // keyword: Texts.join([Dates.format(user.created, true), Dates.format(now, true), keyword]),
      };

      await Model.findOneAndUpdate({ _id: user._id, removed: false }, body).exec();
    }

    return enabled;
  },

  refreshIdToken: async function (refreshToken) {
    if (!refreshToken) return null;

    try {
      const response = await axios.post(
        `${process.env.OIDC_ISSUER}/protocol/openid-connect/token`,
        new URLSearchParams({
          client_id: process.env.OIDC_CLIENT_ID,
          client_secret: process.env.OIDC_CLIENT_SECRET,
          grant_type: 'refresh_token',
          refresh_token: refreshToken,
        })
      );

      return response.data;
    } catch (error) {}

    return null;
  },

  objectToString: function (item) {
    return BaseService.objectToString(item, [...this.basicFields, ...this.populateFields, 'roles']);
  },
};
