/**
 * ===========================================
 * Todo Repository
 * ===========================================
 * 
 * This file contains all database operations for the Todo entity.
 * It's the only place where raw SQL queries are written.
 * 
 * WHAT IS A REPOSITORY?
 * ---------------------
 * A repository is a layer that abstracts database operations.
 * It provides a clean interface for the service layer to interact
 * with the database without knowing the details of SQL queries.
 * 
 * BENEFITS:
 * ---------
 * 1. Separation of Concerns: SQL is isolated in one place
 * 2. Testability: Easy to mock for unit tests
 * 3. Maintainability: Database changes only affect this file
 * 4. Reusability: Same queries can be used by different services
 * 
 * SQL INJECTION PREVENTION:
 * -------------------------
 * All queries use parameterized statements ($1, $2, etc.)
 * NEVER concatenate user input directly into SQL strings!
 */

const db = require('../config/database');

/**
 * Todo Repository Object
 * Contains all database operations for todos
 */
const todoRepository = {
  /**
   * Get all todos from the database
   * 
   * @returns {Promise<Array>} Array of todo objects
   * 
   * SQL EXPLAINED:
   * --------------
   * SELECT * FROM todos    -- Get all columns from the todos table
   * ORDER BY created_at DESC -- Sort by creation date, newest first
   */
  async findAll() {
    const query = `
      SELECT id, title, description, completed, created_at, updated_at
      FROM todos
      ORDER BY created_at DESC
    `;
    
    const result = await db.query(query);
    return result.rows;
  },
  
  /**
   * Get a single todo by its ID
   * 
   * @param {number} id - The todo ID to find
   * @returns {Promise<Object|null>} The todo object or null if not found
   * 
   * SQL EXPLAINED:
   * --------------
   * WHERE id = $1 -- $1 is a parameter placeholder
   * This prevents SQL injection by separating the query from the data
   */
  async findById(id) {
    const query = `
      SELECT id, title, description, completed, created_at, updated_at
      FROM todos
      WHERE id = $1
    `;
    
    const result = await db.query(query, [id]);
    
    // result.rows is an array; return first item or null
    return result.rows[0] || null;
  },
  
  /**
   * Create a new todo
   * 
   * @param {Object} todoData - The todo data
   * @param {string} todoData.title - The todo title (required)
   * @param {string} [todoData.description] - The todo description (optional)
   * @returns {Promise<Object>} The created todo object
   * 
   * SQL EXPLAINED:
   * --------------
   * INSERT INTO todos (columns) -- Specify which columns to insert
   * VALUES ($1, $2)             -- Provide values for those columns
   * RETURNING *                 -- Return the inserted row (PostgreSQL feature!)
   * 
   * The RETURNING clause is super useful - it gives us back the complete
   * record including auto-generated values like id and created_at
   */
  async create(todoData) {
    const { title, description } = todoData;
    
    const query = `
      INSERT INTO todos (title, description)
      VALUES ($1, $2)
      RETURNING id, title, description, completed, created_at, updated_at
    `;
    
    const result = await db.query(query, [title, description || null]);
    return result.rows[0];
  },
  
  /**
   * Update an existing todo
   * 
   * @param {number} id - The todo ID to update
   * @param {Object} todoData - The fields to update
   * @param {string} [todoData.title] - New title
   * @param {string} [todoData.description] - New description
   * @param {boolean} [todoData.completed] - New completed status
   * @returns {Promise<Object|null>} The updated todo or null if not found
   * 
   * SQL EXPLAINED:
   * --------------
   * COALESCE($2, title) -- If $2 is NULL, keep the current 'title' value
   *                     -- This allows partial updates (only update provided fields)
   * 
   * This pattern is useful for PATCH-style updates where you might
   * only want to update one field without affecting others.
   */
  async update(id, todoData) {
    const { title, description, completed } = todoData;
    
    const query = `
      UPDATE todos
      SET 
        title = COALESCE($2, title),
        description = COALESCE($3, description),
        completed = COALESCE($4, completed)
      WHERE id = $1
      RETURNING id, title, description, completed, created_at, updated_at
    `;
    
    // Convert undefined to null for COALESCE to work properly
    const result = await db.query(query, [
      id,
      title !== undefined ? title : null,
      description !== undefined ? description : null,
      completed !== undefined ? completed : null,
    ]);
    
    return result.rows[0] || null;
  },
  
  /**
   * Delete a todo by ID
   * 
   * @param {number} id - The todo ID to delete
   * @returns {Promise<Object|null>} The deleted todo or null if not found
   * 
   * SQL EXPLAINED:
   * --------------
   * DELETE FROM todos WHERE id = $1 -- Remove the row with matching ID
   * RETURNING *                     -- Return what was deleted
   * 
   * Returning the deleted record is useful for:
   * 1. Confirming what was deleted
   * 2. Checking if anything was actually deleted (null = not found)
   */
  async delete(id) {
    const query = `
      DELETE FROM todos
      WHERE id = $1
      RETURNING id, title, description, completed, created_at, updated_at
    `;
    
    const result = await db.query(query, [id]);
    return result.rows[0] || null;
  },
  
  /**
   * Get todos filtered by completion status
   * 
   * @param {boolean} completed - Filter by completed status
   * @returns {Promise<Array>} Array of matching todos
   * 
   * BONUS: This demonstrates filtering with a WHERE clause
   */
  async findByStatus(completed) {
    const query = `
      SELECT id, title, description, completed, created_at, updated_at
      FROM todos
      WHERE completed = $1
      ORDER BY created_at DESC
    `;
    
    const result = await db.query(query, [completed]);
    return result.rows;
  },
};

module.exports = todoRepository;
