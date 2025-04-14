import express from "express";
import authController from "../controllers/auth.controller.js";
import requireAuth from "../middlewares/auth.middleware.js";

const router = express.Router();

router.get("/google/url", authController.getGoogleAuthURL);
router.get("/google/callback", authController.googleCallback);

/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: API for user authentication
 */

/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: API for user authentication
 */

/**
 * @swagger
 * /auth/verify:
 *   get:
 *     summary: Verify if user is authenticated
 *     tags: [Auth]
 *     responses:
 *       "200":
 *         description: User is authenticated with valid cookies
 *       "401":
 *         $ref: '#/components/responses/401'
 *       "500":
 *         $ref: '#/components/responses/500'
 */
router.get("/verify", requireAuth, authController.verify);

/**
 * @swagger
 * /auth/signup:
 *   post:
 *     summary: Register a new user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SignupRequest'
 *     responses:
 *       "201":
 *         description: User registered successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthResponse'
 *       "400":
 *         $ref: '#/components/responses/400'
 *       "500":
 *         $ref: '#/components/responses/500'
 */
router.post("/signup", authController.signup);

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Log in a user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginRequest'
 *     responses:
 *       "200":
 *         description: User logged in successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthResponse'
 *       "401":
 *         $ref: '#/components/responses/401'
 *       "500":
 *         $ref: '#/components/responses/500'
 */
router.post("/login", authController.login);

/**
 * @swagger
 * /auth/logout:
 *   get:
 *     summary: Log out a user
 *     tags: [Auth]
 *     responses:
 *       "200":
 *         description: User logged out successfully
 *       "401":
 *         $ref: '#/components/responses/401'
 *       "500":
 *         $ref: '#/components/responses/500'
 */
router.get("/logout", authController.logout);

/**
 * @swagger
 * /auth/refresh:
 *   get:
 *     summary: Refresh access and refresh tokens
 *     tags: [Auth]
 *     responses:
 *       "200":
 *         description: Tokens refreshed successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthResponse'
 *       "401":
 *         $ref: '#/components/responses/401'
 *       "500":
 *         $ref: '#/components/responses/500'
 */
router.get("/refresh", authController.refresh);

export default router;
