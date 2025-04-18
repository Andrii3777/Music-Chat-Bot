import queryRunner from "./query-runner.service.js";

class ChatService {
  /**
   * Get or create a chat for a user
   * @param {number} userId - User ID
   * @returns {Promise<Object>} Chat object
   */
  async getOrCreateChat(userId) {
    const [existingChat] = await queryRunner.find(
      "SELECT * FROM chats WHERE user_id = $1;",
      [userId],
    );

    if (existingChat) {
      return existingChat;
    }

    return await queryRunner.create(
      "INSERT INTO chats (user_id) VALUES ($1) RETURNING *;",
      [userId],
    );
  }

  /**
   * Get chat by user ID
   * @param {number} userId - User ID
   * @returns {Promise<Object>} Chat object
   * @throws {Object} Error object if chat not found
   */
  async getUserChat(userId) {
    const [chat] = await queryRunner.find(
      "SELECT * FROM chats WHERE user_id = $1;",
      [userId],
    );

    if (!chat) {
      throw { status: 404, message: "Chat not found" };
    }

    return chat;
  }

  /**
   * Delete a chat and all its messages
   * @param {number} chatId - Chat ID to delete
   * @returns {Promise<boolean>} True if successful
   * @throws {Object} Error object if chat not found
   */
  async deleteChat(chatId) {
    // Messages will be deleted automatically by ON DELETE CASCADE
    const rowCount = await queryRunner.delete(
      "DELETE FROM chats WHERE id = $1;",
      [chatId],
    );

    if (rowCount === 0) {
      throw { status: 404, message: "Chat not found" };
    }

    return true;
  }
}

export default new ChatService();
