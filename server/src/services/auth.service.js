import bcrypt from "bcrypt";
import validatePassword from "../validations/password.validation.js";
import validateEmail from "../validations/email.validation.js";
import tokenService from "./token.service.js";
import userService from "./user.service.js";

class AuthService {
  async signup(email, password) {
    const existingUser = await userService.getUserByEmail(email);

    if (existingUser) {
      throw { status: 400, message: "That email is already in use" };
    }

    const emailValidation = validateEmail(email);
    if (emailValidation) {
      throw { status: 400, message: emailValidation };
    }

    if (!password) {
      throw { status: 400, message: "Password is required for regular signup" };
    }

    const passwordValidation = validatePassword(password);
    if (passwordValidation) {
      throw { status: 400, message: passwordValidation };
    }

    const hashedPassword = await bcrypt.hash(password, 8);
    const newUser = await userService.createUser(email, hashedPassword);

    const { accessToken, refreshToken } = tokenService.generateTokens({
      id: newUser.id,
      email,
    });

    await tokenService.saveToken(newUser.id, refreshToken);

    return { userId: newUser.id, accessToken, refreshToken };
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
