const { migrate } = require('./migrate');
const { Models } = require('@/models/utils/models');
const { Reponses } = require('@/helpers');

const listAll = async (Model, req, res) => {
  const result = await Models.getItems(Model);
  return res.status(200).json(Reponses.success(result.map((x) => migrate(x, true, true))));
};

module.exports = listAll;
