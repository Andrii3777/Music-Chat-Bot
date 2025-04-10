import env from "../configs/config.js";
import jwt from "jsonwebtoken";
import userService from "./user.service.js";
import queryRunner from "./query-runner.service.js";

class TokenService {
  generateTokens(payload) {
    const accessToken = jwt.sign(payload, env.JWT_ACCESS_SECRET, {
      expiresIn: `${env.ACCESS_TOKEN_AGE_SECONDS}s`,
    });
    const refreshToken = jwt.sign(payload, env.JWT_REFRESH_SECRET, {
      expiresIn: `${env.REFRESH_TOKEN_AGE_SECONDS}s`,
    });
    return { accessToken, refreshToken };
  }

  validateAccessToken(token) {
    return jwt.verify(token, env.JWT_ACCESS_SECRET);
  }

  validateRefreshToken(token) {
    return jwt.verify(token, env.JWT_REFRESH_SECRET);
  }

  async saveToken(userId, refreshToken) {
    const existingToken = await this.findTokenByUserId(userId);

    if (existingToken) {
      await this.updateToken(userId, refreshToken);
    } else {
      await this.createToken(userId, refreshToken);
    }
  }

  async findTokenByUserId(userId) {
    const tokens = await queryRunner.find(
      "SELECT * FROM refresh_tokens WHERE user_id = $1;",
      [userId],
    );
    return tokens.length > 0 ? tokens[0] : null;
  }

  async updateToken(userId, refreshToken) {
    await queryRunner.update(
      "UPDATE refresh_tokens SET refresh_token = $1 WHERE user_id = $2;",
      [refreshToken, userId],
    );
  }

  async createToken(userId, refreshToken) {
    await queryRunner.create(
      "INSERT INTO refresh_tokens (refresh_token, user_id) VALUES ($1, $2);",
      [refreshToken, userId],
    );
  }

  async removeToken(refreshToken) {
    const rowCount = await queryRunner.delete(
      "DELETE FROM refresh_tokens WHERE refresh_token = $1;",
      [refreshToken],
    );
    return rowCount;
  }

  async refresh(refreshToken) {
    const userData = this.validateRefreshToken(refreshToken);
    const tokenFromDb = await this.findTokenByRefreshToken(refreshToken);

    if (!userData || !tokenFromDb) {
      throw { status: 401, message: "Refresh token is not valid" };
    }

    const user = await userService.getUserById(userData.id);

    if (!user) {
      throw { status: 401, message: "User not found" };
    }

    const { id, email } = user;
    const tokens = this.generateTokens({ id, email });

    await this.saveToken(id, tokens.refreshToken);
    return { tokens, userId: id };
  }

  async findTokenByRefreshToken(refreshToken) {
    const tokens = await queryRunner.find(
      "SELECT * FROM refresh_tokens WHERE refresh_token = $1;",
      [refreshToken],
    );
    return tokens.length > 0 ? tokens[0] : null;
  }
}

export default new TokenService();
