const mongoose = require('mongoose');
const { BaseService } = require('@/services/baseService');

const schema_values = {
  ...BaseService.getSchema(),

  name: { type: String, required: true },
  code: { type: String, index: true },
  jobRequirement: { type: String, index: true },
  unit: { type: String, index: true },
  quotaCoefficient: { type: Number, index: true },
  price: { type: Number, index: true },
  description: { type: String, trim: true },

  priceVersion: { type: mongoose.Schema.ObjectId, ref: 'PriceVersion' },
};

const schema = new mongoose.Schema(schema_values);
BaseService.getSchemaIndex(Object.keys(schema_values)).forEach((key) => schema.index(key));

module.exports = mongoose.model('Price', schema);
