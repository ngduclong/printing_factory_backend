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

  req.session.token = null;
  res
    .clearCookie('token', {
      maxAge: null,
      sameSite: 'none',
      httpOnly: true,
      secure: true,
      domain: req.hostname,
      Path: '/',
    })
    .json({
      success: true,
      result: {},
      message: 'Successfully logout',
    });
};

module.exports = logout;
