/**
 * ===========================================
 * Custom API Error Class
 * ===========================================
 * 
 * This class extends the built-in Error class to create custom errors
 * that include HTTP status codes. This makes error handling much cleaner
 * and more consistent throughout the application.
 * 
 * WHY USE A CUSTOM ERROR CLASS?
 * -----------------------------
 * 1. Consistency: All errors follow the same format
 * 2. HTTP Status Codes: Easy to set appropriate status codes (404, 400, 500, etc.)
 * 3. Clean Controllers: Throw errors instead of manually sending error responses
 * 4. Centralized Handling: One error handler middleware catches all errors
 * 
 * EXAMPLE USAGE:
 * --------------
 * // In a service or controller:
 * if (!todo) {
 *   throw new ApiError(404, 'Todo not found');
 * }
 * 
 * // The error middleware will automatically send:
 * // { success: false, message: 'Todo not found' }
 * // with HTTP status 404
 */

class ApiError extends Error {
  /**
   * Create a new API Error
   * 
   * @param {number} statusCode - HTTP status code (e.g., 400, 404, 500)
   * @param {string} message - Error message to display
   * @param {boolean} isOperational - Is this a known/expected error? (default: true)
   */
  constructor(statusCode, message, isOperational = true) {
    // Call the parent Error constructor with the message
    super(message);
    
    // HTTP status code for the response
    this.statusCode = statusCode;
    
    // Is this an operational error (expected) or a programming error (bug)?
    // Operational errors: Invalid input, resource not found, etc.
    // Programming errors: Bugs, undefined variables, etc.
    this.isOperational = isOperational;
    
    // Capture the stack trace (helpful for debugging)
    // This excludes the constructor call from the stack trace
    Error.captureStackTrace(this, this.constructor);
  }
  
  // ===========================================
  // Static Factory Methods
  // ===========================================
  // These methods provide convenient ways to create common errors
  // without remembering the exact status codes.
  
  /**
   * Create a 400 Bad Request error
   * Use when the client sends invalid data
   */
  static badRequest(message = 'Bad Request') {
    return new ApiError(400, message);
  }
  
  /**
   * Create a 401 Unauthorized error
   * Use when authentication is required but not provided
   */
  static unauthorized(message = 'Unauthorized') {
    return new ApiError(401, message);
  }
  
  /**
   * Create a 403 Forbidden error
   * Use when the user doesn't have permission
   */
  static forbidden(message = 'Forbidden') {
    return new ApiError(403, message);
  }
  
  /**
   * Create a 404 Not Found error
   * Use when a requested resource doesn't exist
   */
  static notFound(message = 'Resource not found') {
    return new ApiError(404, message);
  }
  
  /**
   * Create a 500 Internal Server error
   * Use for unexpected server-side errors
   */
  static internal(message = 'Internal Server Error') {
    return new ApiError(500, message, false);
  }
}

module.exports = ApiError;
