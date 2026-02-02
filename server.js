/**
 * ===========================================
 * Server Entry Point
 * ===========================================
 * 
 * This is the main entry point of the application.
 * It loads environment variables, connects to the database,
 * and starts the HTTP server.
 * 
 * TO START THE SERVER:
 * --------------------
 * Development: npm run dev  (auto-restarts on file changes)
 * Production:  npm start
 * 
 * STARTUP SEQUENCE:
 * -----------------
 * 1. Load environment variables from .env file
 * 2. Import the configured Express app
 * 3. Test database connection
 * 4. Start listening for HTTP requests
 * 5. Set up graceful shutdown handlers
 */

// ===========================================
// Step 1: Load Environment Variables
// ===========================================
// This MUST be done first, before importing any other modules,
// because other modules (like database.js) depend on these variables.

require('dotenv').config();

// ===========================================
// Step 2: Import Dependencies
// ===========================================

const app = require('./src/app');
const { testConnection, closePool } = require('./src/config/database');

// ===========================================
// Step 3: Configuration
// ===========================================

const PORT = process.env.PORT || 3000;
const NODE_ENV = process.env.NODE_ENV || 'development';

// ===========================================
// Step 4: Start the Server
// ===========================================

/**
 * Async function to start the server
 * 
 * We use an async function so we can await the database connection
 * before starting to accept HTTP requests.
 */
const startServer = async () => {
  try {
    // Test database connection before starting
    console.log('🔄 Connecting to database...');
    const dbConnected = await testConnection();
    
    if (!dbConnected) {
      console.error('');
      console.error('⚠️  Could not connect to the database.');
      console.error('   Please check:');
      console.error('   1. PostgreSQL is running');
      console.error('   2. Database credentials in .env are correct');
      console.error('   3. Database "' + process.env.DB_NAME + '" exists');
      console.error('');
      console.error('   To create the database, run:');
      console.error('   psql -U postgres -c "CREATE DATABASE ' + process.env.DB_NAME + ';"');
      console.error('');
      console.error('   Then run the init script:');
      console.error('   psql -U postgres -d ' + process.env.DB_NAME + ' -f scripts/init-db.sql');
      console.error('');
      // Continue anyway - the app will return errors for database operations
      // but will still run for testing purposes
    }
    
    // Start the HTTP server
    const server = app.listen(PORT, () => {
      console.log('');
      console.log('===========================================');
      console.log('🚀 Todo API Server Started');
      console.log('===========================================');
      console.log(`   Environment: ${NODE_ENV}`);
      console.log(`   Port:        ${PORT}`);
      console.log(`   URL:         http://localhost:${PORT}`);
      console.log('');
      console.log('   API Endpoints:');
      console.log(`   - GET    http://localhost:${PORT}/api/todos`);
      console.log(`   - GET    http://localhost:${PORT}/api/todos/:id`);
      console.log(`   - POST   http://localhost:${PORT}/api/todos`);
      console.log(`   - PUT    http://localhost:${PORT}/api/todos/:id`);
      console.log(`   - DELETE http://localhost:${PORT}/api/todos/:id`);
      console.log('');
      console.log('   Health Check:');
      console.log(`   - GET    http://localhost:${PORT}/api/health`);
      console.log('===========================================');
      console.log('');
    });
    
    // ===========================================
    // Step 5: Graceful Shutdown Handling
    // ===========================================
    /**
     * Graceful shutdown ensures that:
     * 1. No new requests are accepted
     * 2. Existing requests are completed
     * 3. Database connections are properly closed
     * 
     * This prevents data corruption and connection leaks.
     */
    
    const gracefulShutdown = async (signal) => {
      console.log(`\n${signal} received. Starting graceful shutdown...`);
      
      // Stop accepting new connections
      server.close(async () => {
        console.log('HTTP server closed');
        
        // Close database connections
        await closePool();
        
        console.log('Graceful shutdown completed');
        process.exit(0);
      });
      
      // Force shutdown after 30 seconds
      setTimeout(() => {
        console.error('Forced shutdown after timeout');
        process.exit(1);
      }, 30000);
    };
    
    // Listen for shutdown signals
    // SIGTERM: Sent by process managers (PM2, Kubernetes, etc.)
    // SIGINT: Sent when you press Ctrl+C in the terminal
    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));
    
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

// ===========================================
// Step 6: Handle Uncaught Errors
// ===========================================
/**
 * These handlers catch errors that weren't handled elsewhere.
 * They're a safety net - ideally, all errors should be handled
 * in the appropriate places (controllers, middleware, etc.)
 */

// Unhandled Promise Rejections (async errors without try-catch)
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Promise Rejection:');
  console.error('Promise:', promise);
  console.error('Reason:', reason);
  // In production, you might want to exit here
  // process.exit(1);
});

// Uncaught Exceptions (synchronous errors not caught)
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:');
  console.error(error);
  // Uncaught exceptions leave the app in an undefined state
  // It's best to exit and let a process manager restart the app
  process.exit(1);
});

// Start the server!
startServer();
