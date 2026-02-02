/**
 * ===========================================
 * Express Application Setup
 * ===========================================
 * 
 * This file configures the Express application with all middleware,
 * routes, and error handlers. It exports the configured app without
 * starting the server (that happens in server.js).
 * 
 * WHY SEPARATE app.js AND server.js?
 * -----------------------------------
 * 1. Testing: You can import the app for testing without starting a server
 * 2. Flexibility: The app can be used in different contexts
 * 3. Clean separation: Configuration vs. execution
 * 
 * MIDDLEWARE ORDER MATTERS!
 * -------------------------
 * Middleware runs in the order it's registered:
 * 1. Body parsing (before routes, so req.body is available)
 * 2. CORS (before routes, to handle preflight requests)
 * 3. Logging (before routes, to log all requests)
 * 4. Routes (the actual endpoints)
 * 5. 404 handler (after routes, catches unmatched requests)
 * 6. Error handler (last, catches all errors)
 */

const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

// Import routes and middleware
const routes = require('./routes');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');

// Create the Express application
const app = express();

/**
 * ===========================================
 * Middleware Configuration
 * ===========================================
 */

/**
 * CORS - Cross-Origin Resource Sharing
 * 
 * WHAT IS CORS?
 * -------------
 * When your API runs on one domain (e.g., api.example.com) and
 * your frontend runs on another (e.g., www.example.com), browsers
 * block requests by default for security. CORS tells browsers
 * "it's okay, this API allows requests from other domains."
 * 
 * This configuration allows requests from any origin.
 * In production, you'd typically restrict this to specific domains.
 */
app.use(cors());

/**
 * JSON Body Parser
 * 
 * This middleware parses incoming JSON request bodies and makes
 * the data available in req.body.
 * 
 * Without this, req.body would be undefined for POST/PUT requests.
 * 
 * The limit option prevents large payloads from consuming too much memory.
 */
app.use(express.json({ limit: '10kb' }));

/**
 * URL-Encoded Body Parser
 * 
 * Parses URL-encoded data (form submissions).
 * extended: true allows for rich objects and arrays to be encoded.
 */
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

/**
 * HTTP Request Logger (Morgan)
 * 
 * Morgan logs HTTP requests to the console, which is helpful for debugging.
 * 
 * 'dev' format shows: :method :url :status :response-time ms
 * Example: GET /api/todos 200 15.123 ms
 * 
 * In production, you might use 'combined' format or disable logging.
 */
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

/**
 * ===========================================
 * Routes
 * ===========================================
 */

/**
 * Root Route
 * 
 * A simple welcome message for the root URL.
 * Helps verify the server is running.
 */
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to the Todo API',
    version: '1.0.0',
    documentation: '/api/health for health check, /api/todos for todos',
  });
});

/**
 * API Routes
 * 
 * All API routes are prefixed with /api
 * This is a common convention that:
 * 1. Clearly identifies API endpoints
 * 2. Allows serving static files from root
 * 3. Makes versioning easier (could be /api/v1, /api/v2)
 */
app.use('/api', routes);

/**
 * ===========================================
 * Error Handling
 * ===========================================
 * These must be registered AFTER all routes!
 */

/**
 * 404 Handler
 * 
 * Catches requests to undefined routes.
 * Must be after all valid routes but before the error handler.
 */
app.use(notFoundHandler);

/**
 * Global Error Handler
 * 
 * Catches all errors thrown in the application.
 * Must be the LAST middleware registered.
 */
app.use(errorHandler);

// Export the configured app
module.exports = app;
