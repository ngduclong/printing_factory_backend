const { migrate } = require('./migrate');
const { Reponses } = require('@/helpers');

const listAll = async (Model, req, res) => {
  const sort = parseInt(req.body.sort) || 'desc';

  //  Query the database for a list of all results
  const result = await Model.find({
    removed: false,
  })
    .sort({ created: sort })
    .populate({
      path: 'centers bookstores',
      select: 'name code enabled removed',
      //     populate: {
      //       path: 'center',
      //       select: 'name code enabled removed'
      //     }
    })
    .exec();

  return res.status(200).json(Reponses.success(result.map((x) => migrate(x, true))));
};

module.exports = listAll;
