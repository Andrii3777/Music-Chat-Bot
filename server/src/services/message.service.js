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
   * Get the last context from chat history
   * @param {number} chatId - The ID of the chat
   * @returns {Promise<string>} The most recent context
   */
  async getLastContext(chatId) {
    const [lastMessage] = await queryRunner.find(
      "SELECT context FROM messages WHERE chat_id = $1 AND context IS NOT NULL ORDER BY created_at DESC LIMIT 1;",
      [chatId],
    );
    return lastMessage?.context || "";
  }

  /**
   * Save a new message to the database
   * @param {Object} params - Message parameters
   * @param {number} params.chatId - Chat ID
   * @param {string|null} params.userMessage - User message text
   * @param {Object|null} params.botMessage - Bot message data
   * @param {string|null} params.context - Context data
   * @returns {Promise<Object>} The created message
   */
  async saveMessage({ chatId, userMessage, botMessage, context }) {
    const newMessage = await queryRunner.create(
      `INSERT INTO messages (chat_id, user_message, bot_message, context) 
       VALUES ($1, $2, $3, $4) RETURNING *;`,
      [chatId, userMessage, botMessage, context],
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

  async getContextHistory(chatId, limit = 5) {
    return await queryRunner.find(
      `SELECT 
         user_message as text, 
         'user' as role,
         created_at
       FROM messages 
       WHERE chat_id = $1 AND user_message IS NOT NULL
       
       UNION ALL
       
       SELECT 
         bot_message->>'text' as text, 
         'bot' as role,
         created_at
       FROM messages 
       WHERE chat_id = $1 AND bot_message IS NOT NULL
       
       ORDER BY created_at DESC 
       LIMIT $2`,
      [chatId, limit],
    );
  }
}

export default new MessageService();
