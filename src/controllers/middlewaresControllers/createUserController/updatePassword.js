const { UserService } = require('@/services/userService');
const { Reponses } = require('@/helpers');

const updatePassword = async (userModel, req, res) => {
  const userProfile = req.user;

  let { newPassword } = req.body;

  const rsMsg = UserService.validatePassword(newPassword);
  if (rsMsg) return res.status(403).json(Reponses.error(rsMsg));

  const result = await UserService.updatePassword(userProfile.id, newPassword);
  if (!result) return res.status(200).json(Reponses.success(null));

  return res.status(403).json(Reponses.error('Failed'));
};

module.exports = updatePassword;
