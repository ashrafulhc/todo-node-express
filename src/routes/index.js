/**
 * ===========================================
 * Route Aggregator
 * ===========================================
 * 
 * This file combines all route modules and exports them as a single router.
 * As your application grows, you'll add more route files here.
 * 
 * WHY USE A ROUTE AGGREGATOR?
 * ---------------------------
 * 1. Cleaner app.js: Instead of importing many route files in app.js,
 *    you import just this one file
 * 2. Organized prefixes: Each route module gets its URL prefix here
 * 3. Easy to add new routes: Just create a new file and add it here
 * 
 * EXAMPLE EXPANSION:
 * ------------------
 * When you add more features, you might have:
 * 
 * router.use('/todos', todoRoutes);
 * router.use('/users', userRoutes);
 * router.use('/categories', categoryRoutes);
 * router.use('/auth', authRoutes);
 */

const express = require('express');
const todoRoutes = require('./todoRoutes');

// Create the main router
const router = express.Router();

/**
 * Health Check Route
 * 
 * A simple endpoint to verify the API is running.
 * Useful for monitoring and load balancers.
 * 
 * GET /api/health
 */
router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'API is running',
    timestamp: new Date().toISOString(),
  });
});

/**
 * Mount Todo Routes
 * 
 * All routes defined in todoRoutes.js will be prefixed with /todos
 * So a route defined as '/' in todoRoutes becomes '/todos' here
 * And '/:id' becomes '/todos/:id'
 */
router.use('/todos', todoRoutes);

// Export the combined router
module.exports = router;
