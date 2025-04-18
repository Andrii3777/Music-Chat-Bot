import queryRunner from "./query-runner.service.js";

class MessageService {
  /**
   * Get all messages for a specific chat
   * @param {number} chatId - The ID of the chat
   * @returns {Promise<Array>} Array of message objects
   */
  async getAllChatMessages(chatId) {
    return await queryRunner.find(
      "SELECT * FROM messages WHERE chat_id = $1 ORDER BY created_at ASC;",
      [chatId],
    );
  }

  /**
   * Save a new message to the database
   * @param {Object} params - Message parameters
   * @param {number} params.chatId - Chat ID
   * @param {string|null} params.userMessage - User message text
   * @param {Object|null} params.botMessage - Bot message data
   * @returns {Promise<Object>} The created message
   */
  async saveMessage({ chatId, userMessage, botMessage }) {
    const newMessage = await queryRunner.create(
      `INSERT INTO messages (chat_id, user_message, bot_message) 
       VALUES ($1, $2, $3) RETURNING *;`,
      [chatId, userMessage, botMessage],
    );

    await this.updateChatTimestamp(chatId);
    return newMessage;
  }

  /**
   * Clear all messages from a chat
   * @param {number} chatId - The ID of the chat to clear
   * @returns {Promise<number>} Number of deleted rows
   */
  async clearChatHistory(chatId) {
    const rowCount = await queryRunner.delete(
      "DELETE FROM messages WHERE chat_id = $1;",
      [chatId],
    );

    await this.updateChatTimestamp(chatId);
    return rowCount;
  }

  /**
   * Update chat's updated_at timestamp
   * @param {number} chatId - The ID of the chat to update
   */
  async updateChatTimestamp(chatId) {
    await queryRunner.update(
      "UPDATE chats SET updated_at = CURRENT_TIMESTAMP WHERE id = $1;",
      [chatId],
    );
  }
}

export default new MessageService();
