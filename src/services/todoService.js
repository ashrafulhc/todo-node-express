/**
 * ===========================================
 * Todo Service
 * ===========================================
 * 
 * This file contains the business logic for todo operations.
 * It sits between the controller and the repository.
 * 
 * WHAT IS A SERVICE LAYER?
 * ------------------------
 * The service layer handles business rules and logic. While this
 * simple Todo app doesn't have complex business rules, the service
 * layer is important for:
 * 
 * 1. Data Transformation: Modifying data before/after database operations
 * 2. Business Rules: Enforcing rules like "can't delete completed todos"
 * 3. Orchestration: Coordinating multiple repository calls
 * 4. Error Handling: Throwing appropriate errors for business rule violations
 * 
 * WHY SEPARATE SERVICE AND REPOSITORY?
 * -------------------------------------
 * - Repository: Pure database operations (CRUD)
 * - Service: Business logic and rules
 * 
 * Example: If you wanted to send an email when a todo is completed,
 * that logic would go in the service, not the repository.
 * 
 * For this simple app, the service is thin (just passes through to
 * the repository), but this structure scales well for complex apps.
 */

const todoRepository = require('../repositories/todoRepository');
const ApiError = require('../utils/ApiError');

/**
 * Todo Service Object
 * Contains business logic for todo operations
 */
const todoService = {
  /**
   * Get all todos
   * 
   * In a more complex app, this might:
   * - Filter based on user permissions
   * - Add pagination
   * - Cache frequently accessed data
   * 
   * @returns {Promise<Array>} Array of all todos
   */
  async getAllTodos() {
    const todos = await todoRepository.findAll();
    return todos;
  },
  
  /**
   * Get a single todo by ID
   * 
   * @param {number} id - The todo ID
   * @returns {Promise<Object>} The todo object
   * @throws {ApiError} 404 if todo not found
   */
  async getTodoById(id) {
    const todo = await todoRepository.findById(id);
    
    // Business rule: Todo must exist
    if (!todo) {
      throw ApiError.notFound(`Todo with ID ${id} not found`);
    }
    
    return todo;
  },
  
  /**
   * Create a new todo
   * 
   * @param {Object} todoData - The todo data
   * @param {string} todoData.title - The todo title
   * @param {string} [todoData.description] - The todo description
   * @returns {Promise<Object>} The created todo
   */
  async createTodo(todoData) {
    // Business rule: Title is required (also validated in controller)
    if (!todoData.title || todoData.title.trim() === '') {
      throw ApiError.badRequest('Title is required');
    }
    
    // Clean up the data before saving
    const cleanData = {
      title: todoData.title.trim(),
      description: todoData.description ? todoData.description.trim() : null,
    };
    
    const newTodo = await todoRepository.create(cleanData);
    return newTodo;
  },
  
  /**
   * Update an existing todo
   * 
   * @param {number} id - The todo ID
   * @param {Object} todoData - The fields to update
   * @returns {Promise<Object>} The updated todo
   * @throws {ApiError} 404 if todo not found
   */
  async updateTodo(id, todoData) {
    // First, check if the todo exists
    const existingTodo = await todoRepository.findById(id);
    
    if (!existingTodo) {
      throw ApiError.notFound(`Todo with ID ${id} not found`);
    }
    
    // Clean up the data (only process provided fields)
    const cleanData = {};
    
    if (todoData.title !== undefined) {
      // Business rule: If title is provided, it can't be empty
      if (todoData.title.trim() === '') {
        throw ApiError.badRequest('Title cannot be empty');
      }
      cleanData.title = todoData.title.trim();
    }
    
    if (todoData.description !== undefined) {
      cleanData.description = todoData.description ? todoData.description.trim() : null;
    }
    
    if (todoData.completed !== undefined) {
      cleanData.completed = Boolean(todoData.completed);
    }
    
    const updatedTodo = await todoRepository.update(id, cleanData);
    return updatedTodo;
  },
  
  /**
   * Delete a todo
   * 
   * @param {number} id - The todo ID
   * @returns {Promise<Object>} The deleted todo
   * @throws {ApiError} 404 if todo not found
   * 
   * BUSINESS RULE EXAMPLE:
   * ----------------------
   * You could add rules here like:
   * - Can't delete completed todos
   * - Only admin can delete
   * - Archive instead of hard delete
   */
  async deleteTodo(id) {
    const deletedTodo = await todoRepository.delete(id);
    
    if (!deletedTodo) {
      throw ApiError.notFound(`Todo with ID ${id} not found`);
    }
    
    return deletedTodo;
  },
  
  /**
   * Get todos by completion status
   * 
   * @param {boolean} completed - Filter by completed status
   * @returns {Promise<Array>} Array of matching todos
   */
  async getTodosByStatus(completed) {
    const todos = await todoRepository.findByStatus(completed);
    return todos;
  },
};

module.exports = todoService;
