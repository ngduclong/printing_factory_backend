const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const authUser = async (req, res, { user, databasePassword, password, UserPasswordModel }) => {
  const isMatch = await bcrypt.compare(databasePassword.salt + password, databasePassword.password);

  if (!isMatch)
    return res.status(403).json({
      success: false,
      result: null,
      message: 'Username or Password incorrect',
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

    // req.session.token = token;
    res.cookie('token', token, {
      maxAge: req.body.remember ? 365 * 24 * 60 * 60 * 1000 : 8 * 60 * 60 * 1000,
      sameSite: 'Lax',
      httpOnly: true,
      secure: false,
      // domain: req.hostname,
      path: '/',
      Partitioned: true,
    });
    res.json({
      success: true,
      result: {
        id: user.id,
        username: user.username,
        name: user.name,
        isAdmin: user.isAdmin,
        email: user.email,
        department: user.department?.name || null,
        photo: user.photo,
        role: user.role,
      },
      message: 'Successfully',
    });
  } else {
    return res.status(403).json({
      success: false,
      result: null,
      message: 'Username or Password incorrect',
    });
  }
};

module.exports = authUser;
