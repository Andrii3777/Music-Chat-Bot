import http from "http";
import { initSocket } from "./sockets/socket.server.js";
import express from "express";
import env from "./configs/config.js";
import loggerMiddleware from "./middlewares/logger.middleware.js";
import apiRouter from "./routes/routes.js";
import cookieParser from "cookie-parser";
import errorMiddleware from "./middlewares/error.middleware.js";
import passport from "./configs/passport.js";
import cors from "cors";

const PORT = env.APP_PORT || 3002;
const app = express();
const server = http.createServer(app);

app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true,
  }),
);
app.use(passport.initialize());
app.use(loggerMiddleware);
app.use(env.API_BASE_PATH, apiRouter);
app.use(errorMiddleware);
initSocket(server);

server.listen(PORT, () => {
  console.log(
    `✅ Server is running: http://localhost:${PORT}${env.API_BASE_PATH}`,
  );
  console.log(
    `📚 Swagger Docs available at: http://localhost:${PORT}${env.API_BASE_PATH}/api-docs`,
  );
});
