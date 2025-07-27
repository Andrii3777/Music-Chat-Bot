import authService from "../services/auth.service.js";
import userService from "../services/user.service.js";
import tokenService from "../services/token.service.js";
import Response from "../utils/response.js";
import passport from "../configs/passport.js";
import env from "../configs/config.js";

class AuthController {
  async getGoogleAuthURL(req, res) {
    const params = new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID,
      redirect_uri: process.env.GOOGLE_CALLBACK_URL,
      response_type: "code",
      scope: "openid email profile",
      access_type: "offline",
      prompt: "consent",
    });

    res.json({
      url: `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`,
    });
  }

  googleCallback(req, res, next) {
    passport.authenticate("google", { session: false }, (err, data) => {
      if (err) return next(err);

      const { tokens } = data;

      setTokenCookies(res, tokens.accessToken, tokens.refreshToken);

      /* res.status(200).json(
        Response.success(200, "User logged in successfully", {
          userId: data.user.id,
        }),
      ); */
      res.send(`
        <html>
          <body>
            <script>
              window.opener.postMessage(
                ${JSON.stringify({ accessToken: tokens.accessToken })},
                ${JSON.stringify(env.CLIENT_URL)}
              );
              window.close();
            </script>
          </body>
        </html>
      `);
    })(req, res, next);
  }

  async verify(req, res, next) {
    try {
      res.status(200).json(
        Response.success(200, "User is authenticated", {
          userId: req.user?.id,
        }),
      );
    } catch (err) {
      next(err);
    }
  }

  async signup(req, res, next) {
    try {
      const { email, password } = req.body;
      const result = await authService.signup(email, password);

      res.status(201).json(
        Response.success(201, "User signed up successfully", {
          userId: result.userId,
        }),
      );
    } catch (err) {
      next(err);
    }
  }

  async verifyEmail(req, res, next) {
    try {
      const { token } = req.query;
      const user = await userService.getUserByVerificationToken(token);

      if (!user || user.verification_token_expires < new Date()) {
        return res
          .status(400)
          .json(Response.error(400, "Verification link is invalid or expired"));
      }

      await userService.markEmailAsVerified(user.id);

      const { accessToken, refreshToken } = tokenService.generateTokens({
        id: user.id,
        email: user.email,
      });

      await tokenService.saveToken(user.id, refreshToken);

      setTokenCookies(res, accessToken, refreshToken);

      res.redirect(`${env.CLIENT_URL}/chatbot`);

      /* res
        .status(200)
        .json(Response.success(200, "Email verified successfully")); */
    } catch (err) {
      next(err);
    }
  }

  async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const result = await authService.login(email, password);

      setTokenCookies(res, result.accessToken, result.refreshToken);

      res.status(200).json(
        Response.success(200, "User logged in successfully", {
          userId: result.userId,
        }),
      );
    } catch (err) {
      next(err);
    }
  }

  async logout(req, res, next) {
    try {
      await authService.logout(req.cookies.refreshToken);
      res.clearCookie("accessToken");
      res.clearCookie("refreshToken");

      res
        .status(200)
        .json(Response.success(200, "User logged out successfully", null));
    } catch (err) {
      next(err);
    }
  }

  async refresh(req, res, next) {
    try {
      const refreshToken = req.cookies.refreshToken;

      if (!refreshToken) {
        throw { status: 401, message: "No refresh token provided" };
      }

      const result = await tokenService.refresh(refreshToken);

      setTokenCookies(
        res,
        result.tokens.accessToken,
        result.tokens.refreshToken,
      );

      res.status(200).json(
        Response.success(200, "Tokens refreshed successfully", {
          userId: result.userId,
        }),
      );
    } catch (err) {
      next(err);
    }
  }
}

/**
 * Sets the access and refresh tokens as HTTP-only cookies.
 * @param {object} res - The HTTP response object.
 * @param {string} accessToken - The access token to set as a cookie.
 * @param {string} refreshToken - The refresh token to set as a cookie.
 * @returns {void}
 */
function setTokenCookies(res, accessToken, refreshToken) {
  res.cookie("accessToken", accessToken, {
    httpOnly: true, // Cookie is not accessible via JavaScript.
    maxAge: process.env.ACCESS_TOKEN_AGE_SECONDS * 1000, // Cookie expiry time in milliseconds.
  });
  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    maxAge: process.env.REFRESH_TOKEN_AGE_SECONDS * 1000,
  });
}

export default new AuthController();
