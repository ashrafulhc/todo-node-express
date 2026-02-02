/**
 * ===========================================
 * Global Error Handling Middleware
 * ===========================================
 * 
 * This middleware catches all errors thrown in the application and
 * sends a consistent JSON error response to the client.
 * 
 * HOW EXPRESS ERROR HANDLING WORKS:
 * ---------------------------------
 * When you call next(error) or throw an error in an async function,
 * Express skips all remaining middleware and routes, jumping directly
 * to error-handling middleware (functions with 4 parameters).
 * 
 * This middleware should be registered LAST in your Express app,
 * after all routes and other middleware.
 * 
 * FLOW:
 * -----
 * 1. Error occurs somewhere in the app
 * 2. Express catches it and calls this middleware
 * 3. We format the error and send a JSON response
 * 4. We log the error for debugging
 */

const ApiError = require('../utils/ApiError');

/**
 * Global error handler middleware
 * 
 * Note: Express identifies error handlers by their 4 parameters
 * (err, req, res, next). Don't remove any of these parameters!
 * 
 * @param {Error} err - The error object
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function (required for error handlers)
 */
const errorHandler = (err, req, res, next) => {
  // Default values for unexpected errors
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Something went wrong';
  
  // ===========================================
  // Handle Specific Error Types
  // ===========================================
  
  // Handle PostgreSQL errors
  if (err.code) {
    switch (err.code) {
      // Unique constraint violation (e.g., duplicate email)
      case '23505':
        statusCode = 409;
        message = 'A record with this value already exists';
        break;
      
      // Foreign key violation
      case '23503':
        statusCode = 400;
        message = 'Referenced record does not exist';
        break;
      
      // Not null violation
      case '23502':
        statusCode = 400;
        message = `Missing required field: ${err.column}`;
        break;
      
      // Invalid text representation (e.g., invalid UUID)
      case '22P02':
        statusCode = 400;
        message = 'Invalid input format';
        break;
    }
  }
  
  // Handle validation errors from express-validator
  if (err.array && typeof err.array === 'function') {
    statusCode = 400;
    message = 'Validation failed';
  }
  
  // ===========================================
  // Log the Error
  // ===========================================
  // In development, log the full error for debugging
  // In production, you might want to use a logging service
  
  if (process.env.NODE_ENV === 'development') {
    console.error('----------------------------------------');
    console.error('ERROR:', err.message);
    console.error('Stack:', err.stack);
    console.error('----------------------------------------');
  } else {
    // In production, only log unexpected errors
    if (!err.isOperational) {
      console.error('UNEXPECTED ERROR:', err);
    }
  }
  
  // ===========================================
  // Send Error Response
  // ===========================================
  // Always send a consistent JSON format
  
  const response = {
    success: false,
    message: message,
  };
  
  // Include stack trace in development for debugging
  if (process.env.NODE_ENV === 'development') {
    response.stack = err.stack;
  }
  
  res.status(statusCode).json(response);
};

/**
 * 404 Not Found Handler
 * 
 * This middleware handles requests to routes that don't exist.
 * Place this AFTER all your routes but BEFORE the error handler.
 */
const notFoundHandler = (req, res, next) => {
  const error = ApiError.notFound(`Route ${req.originalUrl} not found`);
  next(error);
};

/**
 * Async Handler Wrapper
 * 
 * This utility function wraps async route handlers to automatically
 * catch errors and pass them to the error middleware.
 * 
 * Without this, you'd need try-catch in every async route handler.
 * 
 * USAGE:
 * ------
 * // Instead of:
 * router.get('/', async (req, res, next) => {
 *   try {
 *     const data = await someAsyncOperation();
 *     res.json(data);
 *   } catch (error) {
 *     next(error);
 *   }
 * });
 * 
 * // You can write:
 * router.get('/', asyncHandler(async (req, res) => {
 *   const data = await someAsyncOperation();
 *   res.json(data);
 * }));
 * 
 * @param {Function} fn - Async function to wrap
 * @returns {Function} - Wrapped function that catches errors
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = {
  errorHandler,
  notFoundHandler,
  asyncHandler,
};
