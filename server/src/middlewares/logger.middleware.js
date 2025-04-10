import logger from "../utils/logger.js";

const loggerMiddleware = (req, res, next) => {
  const { method, url } = req;
  const start = Date.now();

  res.on("finish", () => {
    const duration = Date.now() - start;
    const status = res.statusCode;

    if (status < 400) {
      logger.info(`${method} ${url} ${status} - ${duration}ms`);
    }
  });

  next();
};

export default loggerMiddleware;
