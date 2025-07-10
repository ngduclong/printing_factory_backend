const mongoose = require('mongoose');
const { Models } = require('@/models/utils/models');
const { Texts, Dates } = require('@/helpers');

const { BaseService } = require('./baseService');
const { EmployeeService } = require('./employeeService');
const { SalaryVersionService } = require('./salaryVersionService');
const { PriceService } = require('./priceService');
const { PriceVersionService } = require('./priceVersionService');

exports.WorkerService = {
  basicFields: ['description'],
  populateFields: ['total', 'startDate', 'endDate'],

  getLookup: function (alias = '') {
    if (alias)
      return [
        ...BaseService.getLookup(mongoose.model('Worker'), alias),
        ...EmployeeService.getLookup(`${alias}.employee`),
        ...SalaryVersionService.getLookup(`${alias}.salaryVersion`),
        ...PriceService.getLookup(`${alias}.price`),
        ...PriceVersionService.getLookup(`${alias}.priceVersion`),
      ];

    return [
      ...EmployeeService.getLookup(`employee`),
      ...SalaryVersionService.getLookup(`salaryVersion`),
      ...PriceService.getLookup(`price`),
      ...PriceVersionService.getLookup(`priceVersion`),
    ];
  },

  getFilterResultProject: function (alias = '') {
    return {
      ...BaseService.getResultProjectObjects(alias, false, [
        '_id',
        ...this.basicFields,
        ...this.populateFields,
      ]),
      employee: {
        ...BaseService.getResultProjectObjects('$employee', false, [
          '_id',
          ...EmployeeService.populateFields,
          ...BaseService.populateFields,
        ]),
      },
      salaryVersion: {
        ...BaseService.getResultProjectObjects('$salaryVersion', false, [
          '_id',
          ...SalaryVersionService.populateFields,
          ...BaseService.populateFields,
        ]),
      },
      price: {
        ...BaseService.getResultProjectObjects('$price', false, [
          '_id',
          ...PriceService.populateFields,
          ...BaseService.populateFields,
        ]),
      },
      priceVersion: {
        ...BaseService.getResultProjectObjects('$priceVersion', false, [
          '_id',
          ...PriceVersionService.populateFields,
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

  getPopulate: function (path = 'workers') {
    return [
      {
        path: path,
        select: `${this.populateFields.join(' ')} ${BaseService.populateFields.join(' ')}`,
        populate: this.getPopulates(),
      },
    ];
  },

  getPopulates: function () {
    return [
      ...EmployeeService.getPopulate('employee'),
      ...SalaryVersionService.getPopulate('salaryVersion'),
      ...PriceService.getPopulate('price'),
      ...PriceVersionService.getPopulate('priceVersion'),
    ];
  },

  addItem: async function (
    employeeId,
    priceId,
    salaryVersion = null,
    priceVersion = null,
    total = 0,
    startDate = new Date(),
    endDate = null,
    description = null
  ) {
    let item = {
      total: total,
      startDate: startDate,
      endDate: endDate,
      description: description,
      price: Models.parseObjectId(priceId),
      employee: Models.parseObjectId(employeeId),
      salaryVersion: salaryVersion,
      priceVersion: priceVersion,
      updated: new Date(),
      created: new Date(),
    };

    const body = {
      employee: item.employee,
      price: item.price,
      salaryVersion: item.salaryVersion,
      priceVersion: item.priceVersion,
      total: item.total,
      startDate: item.startDate,
      endDate: item.endDate,
      description: item.description,
      enabled: true,
      created: item.created,
      updated: item.updated,
      createdBy: null,
      updatedBy: null,
      // ...(await this.getKeyword(item)),
    };

    return this.parse(await Models.addItem(mongoose.model('Worker'), body));
  },

  setItem: async function (item) {
    if (!item) return null;

    item.updated = new Date();
    const body = {
      employee: item.employee,
      total: item.total,
      startDate: item.startDate,
      endDate: item.endDate,
      description: item.description,
      enabled: item.enabled,
      updated: item.updated,
      // ...(await this.getKeyword(item)),
    };

    return this.parse(await Models.setItemById(mongoose.model('Worker'), item.id, body));
  },

  setEndDate: async function (item) {
    if (!item) return null;

    item.updated = new Date();
    const body = {
      endDate: item.endDate,
      updated: item.updated,
      // ...(await this.getKeyword(item)),
    };

    return this.parse(await Models.setItemById(mongoose.model('Worker'), item.id, body));
  },

  setTotal: async function (item) {
    if (!item) return null;

    item.updated = new Date();
    const body = {
      total: item.total,
      // ...(await this.getKeyword(item)),
    };

    return this.parse(await Models.setItemById(mongoose.model('Worker'), item.id, body));
  },

  getKeyword: async function (item) {
    const keyword = Texts.join([item.total]);
    return {
      keywordShort: keyword,
      keyword: Texts.join([
        // Dates.format(item.updated, true),
        // Dates.format(item.created, true),
        Dates.format(item.startDate, true),
        // Dates.format(item.endDate, true),
        keyword,
      ]),
    };
  },

  getItemByID: async function (id) {
    return await Models.getItem(mongoose.model('Worker'), { _id: id, enabled: true });
  },

  parse: function (model, isFlowEnabledChild = false, unsetItemRemoved = true, isLimit = false) {
    if (!model) return null;
    if (model.removed && unsetItemRemoved) return null;

    let newData = BaseService.parse(model, isLimit);
    if (newData.id) {
      if (!isLimit) {
        BaseService.mergeObject(this.populateFields, model, newData);
        BaseService.mergeObject(this.basicFields, model, newData);

        if (typeof model.startDate !== 'undefined')
          newData.startDate = Dates.parse(model.startDate, false, false);

        if (typeof model.endDate !== 'undefined')
          newData.endDate = Dates.parse(model.endDate, false, false);

        if (typeof model.employee !== 'undefined') {
          newData.employee = EmployeeService.parse(model.employee);
          if (typeof newData.employee?.enabled !== 'undefined')
            if (isFlowEnabledChild && !newData.employee?.enabled) newData.enabled = false;
        }

        if (typeof model.employeeName !== 'undefined') newData.employeeName = model.employeeName;
        if (typeof model.employeeCode !== 'undefined') newData.employeeCode = model.employeeCode;
      }
    }

    return newData;
  },

  isAllStatusCompleted: async function (taskItemId) {
    const taskItem = await mongoose.model('TaskItem').findById(taskItemId).lean();
    const notCompletedCount = await mongoose.model('Worker').countDocuments({
      removed: false,
      enabled: true,
      _id: { $in: taskItem.workers },
      endDate: null,
    });

    return notCompletedCount === 0;
  },

  objectToString: function (item) {
    return BaseService.objectToString(item, [
      ...this.basicFields,
      ...this.populateFields,
      'employee',
      'salaryVersion',
      'price',
      'priceVersion',
    ]);
  },
};
