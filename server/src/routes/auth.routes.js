import express from "express";
import authController from "../controllers/auth.controller.js";
import requireAuth from "../middlewares/auth.middleware.js";

const router = express.Router();

router.get("/google/url", authController.getGoogleAuthURL);
router.get("/google/callback", authController.googleCallback);
router.get("/verify", requireAuth, authController.verify);
router.post("/signup", authController.signup);
router.post("/login", authController.login);
router.get("/logout", authController.logout);
router.get("/refresh", authController.refresh);

export default router;
