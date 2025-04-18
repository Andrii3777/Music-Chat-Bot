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
}

export default new UserService();
