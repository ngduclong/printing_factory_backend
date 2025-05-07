const jwt = require('jsonwebtoken');

const authUserSSO = async (req, res, { user, UserPasswordModel }) => {
  const token = jwt.sign(
    {
      id: user._id,
    },
    process.env.JWT_SECRET,
    { expiresIn: req.body.remember ? 365 * 24 + 'h' : '24h' }
  );

  await UserPasswordModel.findOneAndUpdate(
    { user: user._id },
    { $push: { loggedSessions: token } },
    {
      new: true,
    }
  ).exec();

  let roles = [];

  if (user.roles) {
    for (let role of user.roles) {
      if (role.centers) {
        if (!role.enabled || role.removed) continue;

        for (let center of role.centers) {
          if (!center.enabled || center.removed) continue;

          if (!role.isShowAutoTv && !role.isShowFhubTv) continue;

          const item = roles.find((x) => x.code === center.code);
          if (item) {
            // isShow AutoTv
            if (!item['isShowAutoTv'] && role.isShowAutoTv) item['isShowAutoTv'] = true;

            if (!item['isClientEditer'] && role.isClientEditer) item['isClientEditer'] = true;

            if (!item['isClientGroupEditer'] && role.isClientGroupEditer)
              item['isClientGroupEditer'] = true;

            if (!item['isVideoEditer'] && role.isVideoEditer) item['isVideoEditer'] = true;

            // isShow FhubTv
            if (!item['isShowFhubTv'] && role.isShowFhubTv) item['isShowFhubTv'] = true;

            if (!item['isFhubTvEditer'] && role.isFhubTvEditer) item['isFhubTvEditer'] = true;
          } else {
            roles.push({
              name: center.name,
              code: center.code,
              isShowAutoTv: role.isShowAutoTv,
              isClientEditer: role.isClientEditer,
              isClientGroupEditer: role.isClientGroupEditer,
              isVideoEditer: role.isVideoEditer,
              isShowFhubTv: role.isShowFhubTv,
              isFhubTvEditer: role.isFhubTvEditer,
            });
          }
        }
      }
    }
    roles.sort((a, b) => a.code.localeCompare(b.code));
  }

  // res
  //   .status(200)
  //   .cookie('token', token, {
  //     maxAge: req.body.remember ? 365 * 24 * 60 * 60 * 1000 : 8 * 60 * 60 * 1000,
  //     path: '/',
  //   });

  req.session.token = token;

  res.redirect('/login');
};

module.exports = authUserSSO;
