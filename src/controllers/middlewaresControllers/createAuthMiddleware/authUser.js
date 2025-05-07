const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const authUser = async (req, res, { user, databasePassword, password, UserPasswordModel }) => {
  const isMatch = await bcrypt.compare(databasePassword.salt + password, databasePassword.password);

  if (!isMatch)
    return res.status(403).json({
      success: false,
      result: null,
      message: 'Email or Password incorrect',
    });

  if (isMatch === true) {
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

    // req.session.token = token;
    res
      .status(200)
      .cookie('token', token, {
        maxAge: req.body.remember ? 365 * 24 * 60 * 60 * 1000 : 8 * 60 * 60 * 1000,
        sameSite: 'Lax',
        httpOnly: true,
        secure: false,
        // domain: req.hostname,
        path: '/',
        Partitioned: true,
      })
      .json({
        success: true,
        result: {
          id: user.id,
          name: user.name,
          isAdmin: user.isAdmin,
          email: user.email,
          photo: user.photo,
          roles: roles.sort(),
        },
        message: 'Successfully',
      });
  } else {
    return res.status(403).json({
      success: false,
      result: null,
      message: 'Email or Password incorrect',
    });
  }
};

module.exports = authUser;
