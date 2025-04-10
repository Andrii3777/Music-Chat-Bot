import authService from "../services/auth.service.js";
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

      setRefreshTokenCookie(res, tokens.refreshToken);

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

  async signup(req, res, next) {
    try {
      const { email, password } = req.body;
      const result = await authService.signup(email, password);

      setRefreshTokenCookie(res, result.refreshToken);

      res.status(201).json(
        Response.success(201, "User signed up successfully", {
          accessToken: result.accessToken,
        }),
      );
    } catch (err) {
      next(err);
    }
  }

  async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const result = await authService.login(email, password);

      setRefreshTokenCookie(res, result.refreshToken);

      res.status(200).json(
        Response.success(200, "User logged in successfully", {
          accessToken: result.accessToken,
        }),
      );
    } catch (err) {
      next(err);
    }
  }

  async logout(req, res, next) {
    try {
      await authService.logout(req.cookies.refreshToken);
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

      setRefreshTokenCookie(res, result.tokens.refreshToken);

      res.status(200).json(
        Response.success(200, "Tokens refreshed successfully", {
          accessToken: result.tokens.accessToken,
          userId: result.userId,
        }),
      );
    } catch (err) {
      next(err);
    }
  }
}

/**
 * Sets  refresh token as HTTP-only cookies.
 * @param {object} res - The HTTP response object.
 * @param {string} refreshToken - The refresh token to set as a cookie.
 * @returns {void}
 */
function setRefreshTokenCookie(res, refreshToken) {
  res.cookie("refreshToken", refreshToken, {
    httpOnly: true, // Cookie is not accessible via JavaScript.
    maxAge: process.env.REFRESH_TOKEN_AGE_SECONDS * 1000, // Cookie expiry time in milliseconds.
  });
}

export default new AuthController();
