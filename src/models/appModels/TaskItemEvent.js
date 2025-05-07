const mongoose = require('mongoose');
const { BaseUtils } = require('@/models/utils/baseUtils');

const schema_values = {
  ...BaseUtils.getSchema(['created']),
  counting: { type: Number, required: true },

  item: { type: mongoose.Schema.ObjectId, ref: 'TaskItem', required: true },
  worker: { type: mongoose.Schema.ObjectId, ref: 'Worker', required: true },
};

const schema = new mongoose.Schema(schema_values);
BaseUtils.getSchemaIndex(Object.keys(schema_values)).forEach((key) => schema.index(key));

module.exports = mongoose.model('TaskItemEvent', schema);
