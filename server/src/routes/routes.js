import express from "express";
import swaggerUI from "swagger-ui-express";
import swaggerJsDoc from "swagger-jsdoc";
import swaggerOptions from "../utils/swagger.js";
import authRoutes from "../routes/auth.routes.js";
import spotifyRoutes from "../routes/spotify.routes.js";

const apiRouter = express.Router();
const swaggerDocs = swaggerJsDoc(swaggerOptions);

apiRouter.use("/api-docs", swaggerUI.serve, swaggerUI.setup(swaggerDocs));
apiRouter.use("/auth", authRoutes);
apiRouter.use("/spotify", spotifyRoutes);

export default apiRouter;
