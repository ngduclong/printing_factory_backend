const isValidAuthToken = require('./isValidAuthToken');
const isValidToken = require('./isValidToken');
const login = require('./login');
const logout = require('./logout');

const loginSSO = require('./sso/loginSSO');
const logoutSSO = require('./sso/logoutSSO');

const createAuthMiddleware = (userModel) => {
  let authMethods = {};

  authMethods.isValidAuthToken = (req, res, next) =>
    isValidAuthToken(req, res, next, {
      userModel,
    });

  authMethods.isValidToken = (req, res, next) => isValidToken(req, res, next);

  authMethods.login = (req, res) =>
    login(req, res, {
      userModel,
    });

  authMethods.loginSSO = (req, res, profile) =>
    loginSSO(req, res, profile, {
      userModel,
    });

  authMethods.logout = (req, res) =>
    logout(req, res, {
      userModel,
    });

  authMethods.logoutSSO = (req, res) =>
    logoutSSO(req, res, {
      userModel,
    });
  return authMethods;
};

module.exports = createAuthMiddleware;
