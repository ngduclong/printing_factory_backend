const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const { UserService } = require('@/services/userService');

const logoutSSO = async (req, res, { userModel }) => {
  const UserPassword = mongoose.model(userModel + 'Password');
  const User = mongoose.model(userModel);

  const token = req.session.token;
  if (token) {
    const verified = jwt.verify(token, process.env['JWT_SECRET']);

    const user = await User.findOne({ _id: verified?.id, removed: false });
    if (user) {
      await UserPassword.findOneAndUpdate(
        { user: user._id },
        { $pull: { loggedSessions: token } },
        {
          new: true,
        }
      ).exec();
    }

    req.session.token = null;
    // res
    //   .clearCookie('token', {
    //     maxAge: null,
    //     httpOnly: true,
    //     Path: '/',
    //   });
  }

  // logout SSO
  let newToken = await UserService.refreshIdToken(req.session?.passport?.user?.refresh_token);
  if (!newToken || !newToken.id_token) {
    req.session.destroy(() => {
      res.redirect(`${process.env.OIDC_LOGOUT_REDIRECT}`);
    });
    return;
  }

  const logoutUrl = `${process.env.OIDC_ISSUER}/protocol/openid-connect/logout?id_token_hint=${
    newToken.id_token
  }&post_logout_redirect_uri=${encodeURIComponent(process.env.OIDC_LOGOUT_REDIRECT)}`;
  req.session.destroy(() => {
    res.redirect(logoutUrl);
  });
};

module.exports = logoutSSO;
