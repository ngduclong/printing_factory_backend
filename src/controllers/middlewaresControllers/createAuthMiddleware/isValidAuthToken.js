const jwt = require('jsonwebtoken');

const mongoose = require('mongoose');
const { ROLE } = require('@/constants');
const { UserService } = require('@/services/userService');
const { RoleService } = require('@/services/roleService');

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
    const userPromise = User.findOne({ _id: verified.id, removed: false }).populate(
      UserService.getPopulates(true)
    );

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

    user.role = RoleService.parseRoles(user.roles, user.isAdmin);
    userData = {
      id: user.id,
      username: user.username,
      name: user.name,
      isAdmin: user.isAdmin,
      email: user.email,
      department: user.department?.name || null,
      photo: user.photo,
      role: user.role,
    };

    // validate roles
    if (!user.isAdmin) {
      const path = req.originalUrl.split('/');
      const apiPath = path[2];
      let model = path[3];
      const controller = path[4];
      // const center = path[3] ? path[3].split('?')[0] : 'all';
      let isPassed = false;

      if (user.role) {
        if (apiPath == 'report') model = 'report';

        const role = user.role[model];
        if (role) {
          switch (controller) {
            case 'exportList':
            case 'listAll':
            case 'list':
              if (
                role.includes(ROLE.Read) ||
                role.includes(ROLE.Create) ||
                role.includes(ROLE.Update) ||
                role.includes(ROLE.Delete)
              )
                isPassed = true;
              break;
            case 'create':
              if (role.includes(ROLE.Create)) isPassed = true;
              break;
            case 'update':
              if (role.includes(ROLE.Update)) isPassed = true;
              break;
            case 'delete':
              if (role.includes(ROLE.Delete)) isPassed = true;
              break;
          }
        }
      }

      if (req.baseUrl.startsWith('/api/profile') && user.role) isPassed = true;

      if (!isPassed) {
        if (controller == 'listAll') {
          switch (model) {
            case 'user':
              isPassed = true;
              break;
            case 'role':
              if (RoleService.canRead(user.role['user'])) isPassed = true;
              break;
            case 'devicetype':
              if (RoleService.canRead(user.role['device'])) isPassed = true;
              break;
            case 'device':
              if (RoleService.canRead(user.role['device'])) isPassed = true;
              else if (RoleService.canRead(user.role['report'])) isPassed = true;
              break;
            case 'department':
              if (RoleService.canRead(user.role['employee'])) isPassed = true;
              else if (RoleService.canRead(user.role['user'])) isPassed = true;
              else if (RoleService.canRead(user.role['report'])) isPassed = true;
              break;
            case 'employee':
              if (RoleService.canRead(user.role['employee'])) isPassed = true;
              else if (RoleService.canRead(user.role['report'])) isPassed = true;
              break;
            case 'price':
              if (RoleService.canRead(user.role['price'])) isPassed = true;
              else if (RoleService.canRead(user.role['report'])) isPassed = true;
              break;
          }
        }
      }

      if (!isPassed) {
        return res.status(403).json({
          success: false,
          result: null,
          user: userData,
          message: "Your account isn't permission",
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
