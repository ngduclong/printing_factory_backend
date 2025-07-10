const { migrate } = require('./migrate');
const { Models } = require('@/models/utils/models');
const { Reponses } = require('@/helpers');

const read = async (Model, req, res) => {
  const result = await Models.getItem(Model, { _id: req.params.id });
  return res.status(200).json(Reponses.success(migrate(result, true)));
};

module.exports = read;
