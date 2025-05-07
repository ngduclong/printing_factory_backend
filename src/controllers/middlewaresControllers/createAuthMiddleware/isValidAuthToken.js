const jwt = require('jsonwebtoken');

const mongoose = require('mongoose');

const isValidAuthToken = async (req, res, next, { userModel, jwtSecret = 'JWT_SECRET' }) => {
  try {
    const UserPassword = mongoose.model(userModel + 'Password');
    const User = mongoose.model(userModel);
    const token = req.session.token ?? req.cookies.token;

    if (!token)
      return res.status(401).json({
        success: false,
        result: null,
        message: 'No authentication token, authorization denied.',
        jwtExpired: true,
      });

    const verified = jwt.verify(token, process.env[jwtSecret]);

    if (!verified)
      return res.status(401).json({
        success: false,
        result: null,
        message: 'Token verification failed, authorization denied.',
        jwtExpired: true,
      });

    const userPasswordPromise = UserPassword.findOne({ user: verified.id, removed: false });
    const userPromise = User.findOne({ _id: verified.id, removed: false }).populate({
      path: 'roles',
      select:
        'name isShowAutoTv isClientEditer isClientGroupEditer isVideoEditer isShowFhubTv isFhubTvEditer enabled removed centers',
      populate: {
        path: 'centers',
        select: 'name code enabled removed',
      },
    });

    const [user, userPassword] = await Promise.all([userPromise, userPasswordPromise]);

    if (!user)
      return res.status(401).json({
        success: false,
        result: null,
        message: "User doens't Exist, authorization denied.",
        jwtExpired: true,
      });

    if (!user.enabled)
      return res.status(403).json({
        success: false,
        result: null,
        message: 'Your account has been locked',
        jwtExpired: true,
      });

    const { loggedSessions } = userPassword;
    if (!loggedSessions.includes(token))
      return res.status(401).json({
        success: false,
        result: null,
        message: 'User is already logout try to login, authorization denied.',
        jwtExpired: true,
      });

    if (req.url == '/logout' || req.url == '/sso/logout') {
      req.user = user;
      next();
      return;
    }

    let roles = [];
    if (user.roles) {
      for (const role of user.roles) {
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
    userData = {
      id: user.id,
      name: user.name,
      isAdmin: user.isAdmin,
      email: user.email,
      photo: user.photo,
      roles: roles.sort(),
    };

    const controllerEdit = ['create', 'update'];
    const modelReadonly = ['center', 'bookstore'];

    // validate roles
    if (!user.isAdmin) {
      const path = req.url.split('/');
      const model = path[1];
      const controller = path[2];
      const center = path[3] ? path[3].split('?')[0] : 'all';
      let isPassed = false;

      if (req.url.startsWith('/admins/')) {
        return res.status(403).json({
          success: false,
          result: null,
          user: userData,
          message: "User isn't permission.",
        });
      }

      const role = roles.find((x) => x.code === center);

      if (role) {
        if (controllerEdit.includes(controller)) {
          // switch (model) {
          //   case 'client':
          //     if (role.isShowAutoTv && role.isClientEditer) isPassed = true;
          //     break;
          //   case 'clientgroup':
          //     if (role.isShowAutoTv && role.isClientGroupEditer) isPassed = true;
          //     break;
          //   case 'video':
          //     if (role.isShowAutoTv && role.isVideoEditer) isPassed = true;
          //     break;
          //   case 'fhubtv':
          //     if (role.isShowFhubTv && role.isFhubTvEditer) isPassed = true;
          //     break;
          // }
        } else {
          isPassed = true;
        }
      }

      if (modelReadonly.includes(center) && !controllerEdit.includes(controller)) isPassed = true;

      if (req.baseUrl.startsWith('/api/profile')) isPassed = true;

      if (!isPassed) {
        return res.status(403).json({
          success: false,
          result: null,
          user: userData,
          message: "User isn't permission.",
        });
      }
    }

    req.user = userData;
    next();
  } catch (error) {
    return res.status(503).json({
      success: false,
      result: null,
      message: error.message,
      error: error,
      controller: 'isValidAuthToken',
    });
  }
};

module.exports = isValidAuthToken;
