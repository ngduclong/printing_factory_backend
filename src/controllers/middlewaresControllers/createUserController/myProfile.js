const { Reponses } = require('@/helpers');

const myProfile = async (req, res) => {
  if (req.user) return res.status(200).json(Reponses.success(req.user));

  return res.status(403).json(Reponses.error('User profile not avalible!'));
};

module.exports = myProfile;
