const mongoose = require('mongoose');
const createCRUDController = require('@/controllers/middlewaresControllers/createCRUDController');
const remove = require('./remove');

const paginatedList = require('./paginatedList');

function modelController() {
  const Model = mongoose.model('Log');
  const methods = createCRUDController('Log');

  methods.delete = (req, res) => remove(Model, req, res);
  methods.list = (req, res) => paginatedList(Model, req, res);
  return methods;
}

module.exports = modelController();
