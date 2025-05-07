const mongoose = require('mongoose');
const authUserSSO = require('./authUserSSO');
const { UserUtils } = require('@/models/utils/userUtils');

const loginSSO = async (req, res, profile, { userModel }) => {
  const UserPasswordModel = mongoose.model(userModel + 'Password');
  const UserModel = mongoose.model(userModel);

  if (!profile || !profile.emails || profile.emails.length == 0) {
    res.status(200).cookie('auth', 'failed', {
      maxAge: 60000,
      secure: false,
      path: '/',
    });

    res.redirect('/login');
    return;
  }

  let rs = await UserUtils.updateUserFromSSO(
    profile.email,
    profile.full_name,
    profile.groups,
    profile.ou
  );
  if (!rs) {
    res.status(200).cookie('auth', 'not_permission', {
      maxAge: 60000,
      secure: false,
      path: '/',
    });

    res.redirect('/login');
    return;
  }

  const user = await UserModel.findOne({ email: profile.email, removed: false }).populate({
    path: 'roles',
    select:
      'name isShowAutoTv isClientEditer isClientGroupEditer isVideoEditer isShowFhubTv isFhubTvEditer enabled removed centers',
    populate: {
      path: 'centers',
      select: 'name code enabled removed',
    },
  });

  if (!user) {
    res.status(200).cookie('auth', 'not_permission', {
      maxAge: 60000,
      secure: false,
      path: '/',
    });

    res.redirect('/login');
    return;
  }

  if (!user.enabled) {
    res.status(200).cookie('auth', 'locked', {
      maxAge: 60000,
      secure: false,
      path: '/',
    });

    res.redirect('/login');
    return;
  }

  authUserSSO(req, res, { user, UserPasswordModel });
};

module.exports = loginSSO;
