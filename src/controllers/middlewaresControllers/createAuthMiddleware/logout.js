const mongoose = require('mongoose');

const logout = async (req, res, { userModel }) => {
  const UserPassword = mongoose.model(userModel + 'Password');

  const token = req.session.token;
  await UserPassword.findOneAndUpdate(
    { user: req.user._id },
    { $pull: { loggedSessions: token } },
    {
      new: true,
    }
  ).exec();

  req.session.destroy();
  res.clearCookie('token', {
    httpOnly: true,
    sameSite: 'lax',
    secure: false,
    path: '/',
  });
  res.json({
    success: true,
    result: {},
    message: 'Successfully logout',
  });
};

module.exports = logout;
