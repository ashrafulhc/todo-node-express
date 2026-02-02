/**
 * ===========================================
 * Todo Routes
 * ===========================================
 * 
 * This file defines all the API endpoints for todo operations.
 * Routes map HTTP methods and URLs to controller functions.
 * 
 * WHAT ARE ROUTES?
 * ----------------
 * Routes are the entry points to your API. They define:
 * 1. The HTTP method (GET, POST, PUT, DELETE)
 * 2. The URL path (/api/todos, /api/todos/:id)
 * 3. What validation to run
 * 4. What controller function to call
 * 
 * REST API CONVENTIONS:
 * ---------------------
 * This API follows RESTful conventions:
 * 
 * | Method | Endpoint       | Action                    |
 * |--------|----------------|---------------------------|
 * | GET    | /todos         | Get all todos             |
 * | GET    | /todos/:id     | Get a specific todo       |
 * | POST   | /todos         | Create a new todo         |
 * | PUT    | /todos/:id     | Update a todo             |
 * | DELETE | /todos/:id     | Delete a todo             |
 * 
 * ROUTE PARAMETERS:
 * -----------------
 * :id is a route parameter - a dynamic part of the URL.
 * For example, /todos/5 would have id = 5
 * Access it in controllers via req.params.id
 */

const express = require('express');
const todoController = require('../controllers/todoController');

// Create a new router instance
// A router is like a mini Express app that can have its own routes and middleware
const router = express.Router();

/**
 * @route   GET /api/todos
 * @desc    Get all todos
 * @access  Public
 * 
 * Example request:
 *   GET http://localhost:3000/api/todos
 * 
 * Example response:
 *   {
 *     "success": true,
 *     "count": 2,
 *     "data": [
 *       { "id": 1, "title": "Learn Node.js", ... },
 *       { "id": 2, "title": "Build Todo API", ... }
 *     ]
 *   }
 */
router.get('/', todoController.getAllTodos);

/**
 * @route   GET /api/todos/:id
 * @desc    Get a single todo by ID
 * @access  Public
 * 
 * Example request:
 *   GET http://localhost:3000/api/todos/1
 * 
 * Example response:
 *   {
 *     "success": true,
 *     "data": { "id": 1, "title": "Learn Node.js", ... }
 *   }
 */
router.get('/:id', todoController.validateTodoId, todoController.getTodoById);

/**
 * @route   POST /api/todos
 * @desc    Create a new todo
 * @access  Public
 * 
 * Example request:
 *   POST http://localhost:3000/api/todos
 *   Content-Type: application/json
 *   {
 *     "title": "Learn Express.js",
 *     "description": "Complete the Express tutorial"
 *   }
 * 
 * Example response:
 *   {
 *     "success": true,
 *     "message": "Todo created successfully",
 *     "data": { "id": 3, "title": "Learn Express.js", ... }
 *   }
 */
router.post('/', todoController.validateCreateTodo, todoController.createTodo);

/**
 * @route   PUT /api/todos/:id
 * @desc    Update a todo
 * @access  Public
 * 
 * Example request:
 *   PUT http://localhost:3000/api/todos/1
 *   Content-Type: application/json
 *   {
 *     "completed": true
 *   }
 * 
 * Example response:
 *   {
 *     "success": true,
 *     "message": "Todo updated successfully",
 *     "data": { "id": 1, "completed": true, ... }
 *   }
 */
router.put('/:id', todoController.validateUpdateTodo, todoController.updateTodo);

/**
 * @route   DELETE /api/todos/:id
 * @desc    Delete a todo
 * @access  Public
 * 
 * Example request:
 *   DELETE http://localhost:3000/api/todos/1
 * 
 * Example response:
 *   {
 *     "success": true,
 *     "message": "Todo deleted successfully",
 *     "data": { "id": 1, ... }
 *   }
 */
router.delete('/:id', todoController.validateTodoId, todoController.deleteTodo);

module.exports = router;
