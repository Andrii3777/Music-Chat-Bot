import pool from "../configs/db.config.js";

/**
 * QueryRunnerService provides common database operations like find, create, update, and delete.
 */
class QueryRunnerService {
  /**
   * Executes a SELECT query and returns the results.
   * @param {string} query - The SQL query string.
   * @param {Array} params - The parameters for the SQL query.
   * @returns {Promise<Array>} The rows returned by the query.
   */
  async find(query, params = []) {
    const { rows } = await pool.query(query, params);
    return rows;
  }

  /**
   * Executes an INSERT query and returns the inserted row.
   * @param {string} query - The SQL query string.
   * @param {Array} params - The parameters for the SQL query.
   * @returns {Promise<Object>} The inserted row.
   */
  async create(query, params = []) {
    const {
      rows: [row],
    } = await pool.query(query, params);
    return row;
  }

  /**
   * Executes an UPDATE query and returns the updated row.
   * @param {string} query - The SQL query string.
   * @param {Array} params - The parameters for the SQL query.
   * @returns {Promise<Object>} The updated row.
   */
  async update(query, params = []) {
    const {
      rows: [row],
    } = await pool.query(query, params);
    return row;
  }

  /**
   * Executes a DELETE query and returns the number of rows deleted.
   * @param {string} query - The SQL query string.
   * @param {Array} params - The parameters for the SQL query.
   * @returns {Promise<number>} The number of rows deleted.
   */
  async delete(query, params = []) {
    const { rowCount } = await pool.query(query, params);
    return rowCount;
  }
}

export default new QueryRunnerService();
