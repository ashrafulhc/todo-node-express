/**
 * ===========================================
 * Todo Controller
 * ===========================================
 * 
 * This file handles HTTP requests and responses for todo operations.
 * Controllers are the "glue" between the HTTP layer and the service layer.
 * 
 * WHAT DOES A CONTROLLER DO?
 * --------------------------
 * 1. Receive HTTP requests from routes
 * 2. Validate and extract data from requests
 * 3. Call the appropriate service method
 * 4. Format and send HTTP responses
 * 
 * WHAT CONTROLLERS SHOULD NOT DO:
 * --------------------------------
 * 1. Contain business logic (that goes in services)
 * 2. Access the database directly (that goes in repositories)
 * 3. Know about SQL or database structure
 * 
 * VALIDATION:
 * -----------
 * We use express-validator to validate incoming request data.
 * This prevents invalid data from reaching the service layer.
 */

const { body, param, validationResult } = require('express-validator');
const todoService = require('../services/todoService');
const ApiError = require('../utils/ApiError');
const { asyncHandler } = require('../middleware/errorHandler');

/**
 * ===========================================
 * Validation Rules
 * ===========================================
 * 
 * These are reusable validation chains using express-validator.
 * They define what data is valid for each field.
 */

const validateTodoId = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('ID must be a positive integer'),
];

const validateCreateTodo = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ max: 255 })
    .withMessage('Title must be less than 255 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 10000 })
    .withMessage('Description must be less than 10000 characters'),
];

const validateUpdateTodo = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('ID must be a positive integer'),
  body('title')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Title cannot be empty')
    .isLength({ max: 255 })
    .withMessage('Title must be less than 255 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 10000 })
    .withMessage('Description must be less than 10000 characters'),
  body('completed')
    .optional()
    .isBoolean()
    .withMessage('Completed must be a boolean value'),
];

/**
 * Helper function to check validation results
 * 
 * This function checks if any validation errors occurred and
 * throws an ApiError if so. This keeps the controller methods clean.
 * 
 * @param {Object} req - Express request object
 * @throws {ApiError} 400 if validation fails
 */
const checkValidation = (req) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    // Format the errors nicely
    const errorMessages = errors.array().map(err => err.msg);
    throw ApiError.badRequest(errorMessages.join(', '));
  }
};

/**
 * ===========================================
 * Controller Methods
 * ===========================================
 * 
 * Each method handles a specific HTTP endpoint.
 * They're wrapped with asyncHandler to catch async errors.
 */

/**
 * GET /api/todos
 * Get all todos
 * 
 * RESPONSE FORMAT:
 * {
 *   success: true,
 *   count: 5,
 *   data: [{ id, title, description, completed, created_at, updated_at }, ...]
 * }
 */
const getAllTodos = asyncHandler(async (req, res) => {
  const todos = await todoService.getAllTodos();
  
  res.status(200).json({
    success: true,
    count: todos.length,
    data: todos,
  });
});

/**
 * GET /api/todos/:id
 * Get a single todo by ID
 * 
 * RESPONSE FORMAT:
 * {
 *   success: true,
 *   data: { id, title, description, completed, created_at, updated_at }
 * }
 */
const getTodoById = asyncHandler(async (req, res) => {
  // Validate the request
  checkValidation(req);
  
  const { id } = req.params;
  const todo = await todoService.getTodoById(parseInt(id));
  
  res.status(200).json({
    success: true,
    data: todo,
  });
});

/**
 * POST /api/todos
 * Create a new todo
 * 
 * REQUEST BODY:
 * {
 *   "title": "Learn Node.js",
 *   "description": "Complete the tutorial"  // optional
 * }
 * 
 * RESPONSE FORMAT:
 * {
 *   success: true,
 *   message: "Todo created successfully",
 *   data: { id, title, description, completed, created_at, updated_at }
 * }
 */
const createTodo = asyncHandler(async (req, res) => {
  // Validate the request
  checkValidation(req);
  
  const { title, description } = req.body;
  const newTodo = await todoService.createTodo({ title, description });
  
  // 201 Created is the appropriate status for successful resource creation
  res.status(201).json({
    success: true,
    message: 'Todo created successfully',
    data: newTodo,
  });
});

/**
 * PUT /api/todos/:id
 * Update an existing todo
 * 
 * REQUEST BODY (all fields optional):
 * {
 *   "title": "Updated title",
 *   "description": "Updated description",
 *   "completed": true
 * }
 * 
 * RESPONSE FORMAT:
 * {
 *   success: true,
 *   message: "Todo updated successfully",
 *   data: { id, title, description, completed, created_at, updated_at }
 * }
 */
const updateTodo = asyncHandler(async (req, res) => {
  // Validate the request
  checkValidation(req);
  
  const { id } = req.params;
  const { title, description, completed } = req.body;
  
  const updatedTodo = await todoService.updateTodo(parseInt(id), {
    title,
    description,
    completed,
  });
  
  res.status(200).json({
    success: true,
    message: 'Todo updated successfully',
    data: updatedTodo,
  });
});

/**
 * DELETE /api/todos/:id
 * Delete a todo
 * 
 * RESPONSE FORMAT:
 * {
 *   success: true,
 *   message: "Todo deleted successfully",
 *   data: { id, title, ... }  // The deleted todo
 * }
 */
const deleteTodo = asyncHandler(async (req, res) => {
  // Validate the request
  checkValidation(req);
  
  const { id } = req.params;
  const deletedTodo = await todoService.deleteTodo(parseInt(id));
  
  res.status(200).json({
    success: true,
    message: 'Todo deleted successfully',
    data: deletedTodo,
  });
});

// Export all controller methods and validation rules
module.exports = {
  // Validation rules (used in routes)
  validateTodoId,
  validateCreateTodo,
  validateUpdateTodo,
  
  // Controller methods
  getAllTodos,
  getTodoById,
  createTodo,
  updateTodo,
  deleteTodo,
};
