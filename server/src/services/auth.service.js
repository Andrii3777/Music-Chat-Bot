import bcrypt from "bcrypt";
import AuthValidator from "../validators/auth.validator.js";
import tokenService from "./token.service.js";
import userService from "./user.service.js";
import crypto from "crypto";
import emailService from "./email.service.js";

class AuthService {
  async signup(email, password) {
    const existingUser = await userService.getUserByEmail(email);

    if (existingUser) {
      throw { status: 400, message: "That email is already in use" };
    }

    const emailError = AuthValidator.validateEmail(email);
    if (emailError) {
      throw { status: 400, message: emailError };
    }

    const passwordError = AuthValidator.validatePassword(password);
    if (passwordError) {
      throw { status: 400, message: passwordError };
    }

    const hashedPassword = await bcrypt.hash(password, 8);
    const newUser = await userService.createUser(email, hashedPassword);

    const token = crypto.randomBytes(32).toString("hex");
    console.log("token: ", token);
    const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24); // 24h
    console.log("expiresAt: ", expiresAt);

    await userService.updateVerificationToken(newUser.id, token, expiresAt);

    await emailService.sendVerificationEmail(email, token);

    return { userId: newUser.id };
  }

  async login(email, password) {
    const user = await userService.getUserByEmail(email);

    if (!user) {
      throw { status: 401, message: "Email or password is incorrect" };
    }

    if (!user.password_hash) {
      throw {
        status: 401,
        message:
          "This account was registered via Google. Please use Google Sign-In",
      };
    }

    const isPasswordMatch = await bcrypt.compare(password, user.password_hash);

    if (!isPasswordMatch) {
      throw { status: 401, message: "Email or password is incorrect" };
    }

    if (!user.is_verified) {
      throw { status: 403, message: "Please verify your email first" };
    }

    const { accessToken, refreshToken } = tokenService.generateTokens({
      id: user.id,
      email,
    });
    await tokenService.saveToken(user.id, refreshToken);

    return { userId: user.id, accessToken, refreshToken };
  }

  async logout(refreshToken) {
    const rowCount = await tokenService.removeToken(refreshToken);

    if (rowCount === 0) {
      throw { status: 404, message: "Refresh token not found" };
    }

    return true;
  }
}

export default new AuthService();
