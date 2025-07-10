const mongoose = require('mongoose');
const { BaseService } = require('@/services/baseService');

const schema_values = {
  ...BaseService.getSchema(['removed', 'created']),
  counting: { type: Number, required: true },

  item: { type: mongoose.Schema.ObjectId, ref: 'TaskItem', required: true },
  worker: { type: mongoose.Schema.ObjectId, ref: 'Worker', required: true },
};

const schema = new mongoose.Schema(schema_values);
BaseService.getSchemaIndex(Object.keys(schema_values)).forEach((key) => schema.index(key));

module.exports = mongoose.model('TaskItemEvent', schema);
