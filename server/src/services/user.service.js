import queryRunner from "./query-runner.service.js";

class UserService {
  async getUserByEmail(email) {
    const [user] = await queryRunner.find(
      "SELECT * FROM users WHERE email = $1;",
      [email],
    );
    return user || null;
  }

  async getUserById(userId) {
    const [user] = await queryRunner.find(
      `SELECT u.id, u.email
         FROM users u
         WHERE u.id = $1;`,
      [userId],
    );

    if (!user) {
      throw { status: 404, message: "User not found" };
    }

    return user;
  }

  async createUser(email, passwordHash) {
    const newUser = await queryRunner.create(
      `INSERT INTO users (email, password_hash)
       VALUES ($1, $2) RETURNING id, email;`,
      [email, passwordHash],
    );
    return newUser;
  }

  async updateVerificationToken(userId, token, expiresAt) {
    await queryRunner.update(
      `UPDATE users
       SET verification_token = $1,
           verification_token_expires = $2
       WHERE id = $3;`,
      [token, expiresAt, userId],
    );
  }

  async getUserByVerificationToken(token) {
    const [user] = await queryRunner.find(
      `SELECT * FROM users WHERE verification_token = $1;`,
      [token],
    );
    return user || null;
  }

  async markEmailAsVerified(userId) {
    await queryRunner.update(
      `UPDATE users
       SET is_verified = true,
           verification_token = NULL,
           verification_token_expires = NULL
       WHERE id = $1;`,
      [userId],
    );
  }
}

export default new UserService();
