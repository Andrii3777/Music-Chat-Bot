import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import env from "../configs/config.js";
import tokenService from "../services/token.service.js";
import userService from "../services/user.service.js";

passport.use(
  new GoogleStrategy(
    {
      clientID: env.GOOGLE_CLIENT_ID,
      clientSecret: env.GOOGLE_CLIENT_SECRET,
      callbackURL: env.GOOGLE_CALLBACK_URL,
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        const email = profile.emails[0].value;
        let user = await userService.getUserByEmail(email);

        if (!user) {
          user = await userService.createUser(email, null);
        }

        const tokens = tokenService.generateTokens({
          id: user.id,
          email: user.email,
        });
        await tokenService.saveToken(user.id, tokens.refreshToken);

        done(null, { user, tokens });
      } catch (err) {
        done(err);
      }
    },
  ),
);

passport.serializeUser((data, done) => done(null, data));
passport.deserializeUser((data, done) => done(null, data));

export default passport;
