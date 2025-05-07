const { migrate } = require('./migrate');

const { Reponses } = require('@/helpers');

const listAll = async (Model, req, res) => {
  const pipeline = [
    {
      $match: {
        // enabled: true,
        removed: false,
      },
    },
    {
      $sort: { name: -1 },
    },
    {
      $project: {
        _id: 1,
        enabled: 1,
        name: 1,
        code: 1,
        eui: 1,
        description: 1,
        info: 1,
        online: 1,
        created: 1,
        keyword: 1,
      },
    },
    {
      $sort: { created: -1 },
    },
  ];

  const result = await Model.aggregate(pipeline);

  return res.status(200).json(Reponses.success(result.map((x) => migrate(x, true))));
};

module.exports = listAll;
