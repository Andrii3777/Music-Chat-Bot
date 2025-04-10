/**
 * A standardized response format for API responses.
 * @class
 */
export default class Response {
  /**
   * Creates a new Response instance.
   * @param {boolean} ok - Indicates whether the request was successful (true) or not (false).
   * @param {number} code - The HTTP status code.
   * @param {string} message - A message describing the result of the request.
   * @param {object|null} data - The data to be returned (if any).
   */
  constructor(ok = false, code = 400, message = "", data = null) {
    this.ok = ok;
    this.code = code;
    this.message = message;
    this.data = data;
  }

  static success(code = 200, message = "Request successful", data = null) {
    return new Response(true, code, message, data);
  }

  static error(code = 400, message = "Request failed", data = null) {
    return new Response(false, code, message, data);
  }
}
