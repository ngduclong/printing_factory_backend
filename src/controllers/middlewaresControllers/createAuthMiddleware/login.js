// const bcrypt = require('bcryptjs');
// const jwt = require('jsonwebtoken');
const Joi = require('joi');

const mongoose = require('mongoose');

// const checkAndCorrectURL = require('./checkAndCorrectURL');

// const { loadSettings } = require('@/middlewares/settings');
// const { useAppSettings } = require('@/settings');

const authUser = require('./authUser');

const login = async (req, res, { userModel }) => {
  const UserPasswordModel = mongoose.model(userModel + 'Password');
  const UserModel = mongoose.model(userModel);
  const { email, password } = req.body;

  // validate
  const objectSchema = Joi.object({
    email: Joi.string()
      .email({ tlds: { allow: true } })
      .required(),
    password: Joi.string().required(),
  });

  const { error, value } = objectSchema.validate({ email, password });
  if (error) {
    return res.status(409).json({
      success: false,
      result: null,
      error: error,
      message: 'Email or Password incorrect',
      errorMessage: error.message,
    });
  }

  const user = await UserModel.findOne({ email: email, removed: false }).populate({
    path: 'roles',
    select:
      'name isShowAutoTv isClientEditer isClientGroupEditer isVideoEditer isShowFhubTv isFhubTvEditer enabled removed centers',
    populate: {
      path: 'centers',
      select: 'name code enabled removed',
    },
  });

  if (!user)
    return res.status(404).json({
      success: false,
      result: null,
      message: 'Email or Password incorrect',
    });

  const databasePassword = await UserPasswordModel.findOne({ user: user._id, removed: false });

  if (!user.enabled)
    return res.status(409).json({
      success: false,
      result: null,
      message: 'Account has been locked',
    });

  //  authUser if your has correct password
  authUser(req, res, { user, databasePassword, password, UserPasswordModel });
};

module.exports = login;
