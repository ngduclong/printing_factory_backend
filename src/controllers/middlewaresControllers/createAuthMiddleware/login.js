// const bcrypt = require('bcryptjs');
// const jwt = require('jsonwebtoken');
const Joi = require('joi');

const mongoose = require('mongoose');
const { UserService } = require('@/services/userService');
const { RoleService } = require('@/services/roleService');
// const checkAndCorrectURL = require('./checkAndCorrectURL');

// const { loadSettings } = require('@/middlewares/settings');
// const { useAppSettings } = require('@/settings');

const authUser = require('./authUser');

const login = async (req, res, { userModel }) => {
  const UserPasswordModel = mongoose.model(userModel + 'Password');
  const UserModel = mongoose.model(userModel);
  const { username, password } = req.body;

  // validate
  const objectSchema = Joi.object({
    username: Joi.string().required(),
    password: Joi.string().required(),
  });

  const { error, value } = objectSchema.validate({ username, password });
  if (error) {
    return res.status(409).json({
      success: false,
      result: null,
      error: error,
      message: 'Username or Password incorrect',
      errorMessage: error.message,
    });
  }

  const user = await UserModel.findOne({ username: username, removed: false }).populate(
    UserService.getPopulates(true)
  );

  if (!user)
    return res.status(404).json({
      success: false,
      result: null,
      message: 'Username or Password incorrect',
    });

  const databasePassword = await UserPasswordModel.findOne({ user: user._id, removed: false });

  if (!user.enabled)
    return res.status(409).json({
      success: false,
      result: null,
      message: 'Account has been locked',
    });

  user.role = RoleService.parseRoles(user.roles, user.isAdmin);
  if (!user.isAdmin && !user.role)
    return res.status(409).json({
      success: false,
      result: null,
      message: "Your account isn't permission",
    });

  //  authUser if your has correct password
  authUser(req, res, { user, databasePassword, password, UserPasswordModel });
};

module.exports = login;
