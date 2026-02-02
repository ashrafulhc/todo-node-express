/**
 * ===========================================
 * Database Configuration
 * ===========================================
 * 
 * This file sets up the PostgreSQL connection using the 'pg' library.
 * We use a "connection pool" for efficient database connections.
 * 
 * WHAT IS A CONNECTION POOL?
 * --------------------------
 * Instead of creating a new database connection for every request
 * (which is slow and resource-intensive), a pool maintains a set of
 * reusable connections. When your app needs to query the database,
 * it borrows a connection from the pool and returns it when done.
 * 
 * Think of it like a library: instead of buying a new book every time
 * you want to read, you borrow one and return it for others to use.
 * 
 * WHY USE A POOL?
 * ---------------
 * 1. Performance: Reusing connections is faster than creating new ones
 * 2. Resource Management: Limits the number of simultaneous connections
 * 3. Reliability: Handles connection failures gracefully
 */

const { Pool } = require('pg');

// Create a new connection pool with configuration from environment variables
// The Pool will automatically manage connections for us
const pool = new Pool({
  host: process.env.DB_HOST,         // Database server address
  port: process.env.DB_PORT,         // Database port (default: 5432)
  database: process.env.DB_NAME,     // Name of your database
  user: process.env.DB_USER,         // Database username
  password: process.env.DB_PASSWORD, // Database password
  
  // Pool Configuration
  // ------------------
  max: 10,                           // Maximum number of connections in the pool
  idleTimeoutMillis: 30000,          // Close idle connections after 30 seconds
  connectionTimeoutMillis: 2000,     // Return an error after 2 seconds if no connection available
});

/**
 * Test the database connection
 * 
 * This function is called when the app starts to verify that
 * the database is accessible. If it fails, we log an error
 * but don't crash the app (you might want to change this behavior
 * in production).
 */
const testConnection = async () => {
  try {
    const client = await pool.connect();
    console.log('✅ Database connected successfully');
    client.release(); // Always release the connection back to the pool!
    return true;
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    return false;
  }
};

/**
 * Execute a database query
 * 
 * This is a helper function that makes it easy to run SQL queries.
 * It automatically handles getting and releasing connections.
 * 
 * @param {string} text - The SQL query string (use $1, $2, etc. for parameters)
 * @param {Array} params - Array of values to substitute into the query
 * @returns {Promise<Object>} - The query result
 * 
 * EXAMPLE USAGE:
 * --------------
 * // Simple query
 * const result = await query('SELECT * FROM todos');
 * 
 * // Query with parameters (prevents SQL injection!)
 * const result = await query('SELECT * FROM todos WHERE id = $1', [todoId]);
 * 
 * IMPORTANT: Always use parameterized queries ($1, $2, etc.) instead of
 * string concatenation to prevent SQL injection attacks!
 * 
 * BAD:  query(`SELECT * FROM todos WHERE id = ${todoId}`)  // SQL injection risk!
 * GOOD: query('SELECT * FROM todos WHERE id = $1', [todoId])  // Safe!
 */
const query = async (text, params) => {
  const start = Date.now(); // Track query execution time
  const result = await pool.query(text, params);
  const duration = Date.now() - start;
  
  // Log slow queries in development (helpful for debugging)
  if (process.env.NODE_ENV === 'development' && duration > 100) {
    console.log('⚠️  Slow query detected:', { text, duration: `${duration}ms` });
  }
  
  return result;
};

/**
 * Graceful shutdown handler
 * 
 * When the application shuts down, we need to properly close
 * all database connections to avoid leaving orphaned connections.
 */
const closePool = async () => {
  await pool.end();
  console.log('Database pool closed');
};

// Export the functions for use in other files
module.exports = {
  query,
  testConnection,
  closePool,
  pool, // Export pool directly if needed for transactions
};
