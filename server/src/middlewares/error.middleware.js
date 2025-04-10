import Response from "../utils/response.js";
import logger from "../utils/logger.js";

/**
 * Error-handling middleware for Express.
 * @param {Error} err - The error object.
 * @param {object} req - The HTTP request object.
 * @param {object} res - The HTTP response object.
 * @param {function} next - The next middleware function.
 */

// eslint-disable-next-line no-unused-vars
const errorMiddleware = (err, req, res, next) => {
  const statusCode = err.status || 500;
  const message = err.message || "Internal Server Error";

  const logMessage = `${req.method} ${req.originalUrl} ${statusCode} - ${message}`;
  logger.error(logMessage);

  res.status(statusCode).json(Response.error(statusCode, message));
};

export default errorMiddleware;
