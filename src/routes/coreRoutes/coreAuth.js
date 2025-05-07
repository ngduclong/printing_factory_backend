const express = require('express');

const router = express.Router();

const { catchErrors } = require('@/handlers/errorHandlers');
const adminAuth = require('@/controllers/coreControllers/adminAuth');

const session = require('express-session');
const passport = require('@/controllers/middlewaresControllers/createAuthMiddleware/sso/oidcAuth');

router.use(
  session({
    secret: process.env.JWT_SECRET,
    resave: false,
    saveUninitialized: true,
    cookie: {
      // secure: false,
      httpOnly: false,
      maxAge: 8 * 60 * 60 * 1000,
    },
  })
);

router.use(passport.initialize());
router.use(passport.session());

router.route('/login').post(catchErrors(adminAuth.login));
router.route('/logout').post(adminAuth.isValidAuthToken, catchErrors(adminAuth.logout));

// SSO
router.get('/sso/login', passport.authenticate('oidc'));

router.get('/sso/callback', (req, res, next) => {
  passport.authenticate('oidc', (err, user, info) => {
    if (err) {
      console.error('Error during authentication:', err);
    }

    if (!user) {
      console.error('Error info:', info);
    }

    req.logIn(user, (err) => {
      return adminAuth.loginSSO(req, res, user);
    });
  })(req, res, next);
});

router.route('/sso/logout').get(catchErrors(adminAuth.logoutSSO));

// router.route('/forgetpassword').post(catchErrors(adminAuth.forgetPassword));
// router.route('/resetpassword').post(catchErrors(adminAuth.resetPassword));

// heathcheck
router.route('/heathcheck').get(
  catchErrors(async (req, res) => {
    return res.status(200).json({
      status: 'Healthy',
    });
  })
);

module.exports = router;
