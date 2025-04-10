import tokenService from "../services/token.service.js";

/**
 * Defines the current user ID from the refresh token.
 * @param {object} req - The HTTP request object.
 * @returns {number|null} The user ID or null if not found.
 */
function defineCurrentUserId(req) {
  const refreshToken = req.cookies.refreshToken;

  if (!refreshToken) {
    return null;
  }

  const payloadRefresh = tokenService.validateRefreshToken(refreshToken);
  return payloadRefresh?.id || null;
}

export default defineCurrentUserId;
