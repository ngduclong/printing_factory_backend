const passport = require('passport');
const OpenIDConnectStrategy = require('passport-openidconnect').Strategy;
const jwt = require('jsonwebtoken');

console.log('🔵 OIDC_ISSUER:', process.env.OIDC_ISSUER);
console.log('🔵 OIDC_CLIENT_ID:', process.env.OIDC_CLIENT_ID);
console.log('🔵 OIDC_CALLBACK_URL:', process.env.OIDC_CALLBACK_URL);

if (!process.env.OIDC_ISSUER || !process.env.OIDC_CLIENT_ID || !process.env.OIDC_CALLBACK_URL) {
  console.error('❌ LỖI: Chưa cấu hình đầy đủ biến môi trường SSO.');
}

passport.use(
  'oidc',
  new OpenIDConnectStrategy(
    {
      issuer: process.env.OIDC_ISSUER,
      authorizationURL: `${process.env.OIDC_ISSUER}/protocol/openid-connect/auth`,
      tokenURL: `${process.env.OIDC_ISSUER}/protocol/openid-connect/token`,
      userInfoURL: `${process.env.OIDC_ISSUER}/protocol/openid-connect/userinfo`,
      clientID: process.env.OIDC_CLIENT_ID,
      clientSecret: process.env.OIDC_CLIENT_SECRET,
      callbackURL: process.env.OIDC_CALLBACK_URL,
      scope: ['openid', 'profile', 'email'],
    },
    async (issuer, profile, context, idToken, accessToken, refreshToken, params, done) => {
      let access_info = jwt.decode(accessToken, { complete: true });

      profile.refresh_token = refreshToken;
      // profile.accessToken = accessToken;

      if (access_info.payload) {
        let payload = access_info.payload;
        if (payload.name) profile.full_name = payload.name;
        if (payload.email) profile.email = payload.email;
        if (payload.groups) profile.groups = payload.groups;
        if (payload.title) profile.title = payload.title;
        if (payload.ou) profile.ou = payload.ou.toUpperCase().trim();
      }

      return done(null, profile);
    }
  )
);

passport.serializeUser((user, done) => {
  done(null, user);
});

passport.deserializeUser((user, done) => {
  done(null, user);
});

module.exports = passport;
