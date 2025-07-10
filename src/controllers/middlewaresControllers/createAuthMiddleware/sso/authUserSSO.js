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
