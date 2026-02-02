-- ===========================================
-- Database Initialization Script
-- ===========================================
-- 
-- This script creates the database and table structure for the Todo app.
-- 
-- HOW TO RUN THIS SCRIPT:
-- -----------------------
-- Option 1: Using psql command line
--   psql -U postgres -f scripts/init-db.sql
--
-- Option 2: Using psql interactive mode
--   1. Connect to PostgreSQL: psql -U postgres
--   2. Run: \i scripts/init-db.sql
--
-- Option 3: Using a GUI tool (pgAdmin, DBeaver, etc.)
--   Copy and paste this script into the query editor and execute
--
-- NOTE: Make sure PostgreSQL is running before executing this script!
-- ===========================================

-- ===========================================
-- Step 1: Create the Database
-- ===========================================
-- First, we need to create the database if it doesn't exist.
-- Note: In PostgreSQL, you cannot use IF NOT EXISTS with CREATE DATABASE
-- in a standard SQL script, so you may need to create it manually first
-- or handle the error if it already exists.

-- Uncomment the line below if running from psql connected to 'postgres' database:
-- CREATE DATABASE todo_db;

-- ===========================================
-- Step 2: Connect to the Database
-- ===========================================
-- If running via psql, uncomment this line to switch to the todo_db database:
-- \c todo_db

-- ===========================================
-- Step 3: Create the Todos Table
-- ===========================================
-- 
-- TABLE STRUCTURE EXPLAINED:
-- --------------------------
-- 
-- id          : Unique identifier for each todo (auto-incrementing)
--               SERIAL is a PostgreSQL shorthand for auto-increment integer
-- 
-- title       : The main text of the todo item
--               VARCHAR(255) limits the length to 255 characters
--               NOT NULL means this field is required
-- 
-- description : Optional longer description of the todo
--               TEXT allows for longer content with no practical limit
-- 
-- completed   : Whether the todo is done or not
--               BOOLEAN can be true or false
--               DEFAULT false means new todos start as incomplete
-- 
-- created_at  : When the todo was created
--               TIMESTAMP stores date and time
--               DEFAULT CURRENT_TIMESTAMP auto-fills with current time
-- 
-- updated_at  : When the todo was last modified
--               Useful for tracking changes
--

CREATE TABLE IF NOT EXISTS todos (
    id          SERIAL PRIMARY KEY,
    title       VARCHAR(255) NOT NULL,
    description TEXT,
    completed   BOOLEAN DEFAULT false,
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ===========================================
-- Step 4: Create an Index for Better Performance
-- ===========================================
-- An index speeds up queries that filter by the 'completed' column.
-- This is useful when you want to show only completed or pending todos.
-- 
-- WHAT IS AN INDEX?
-- -----------------
-- Think of it like an index in a book. Instead of reading every page
-- to find a topic, you look it up in the index to jump directly to it.
-- Databases use indexes the same way to find rows faster.

CREATE INDEX IF NOT EXISTS idx_todos_completed ON todos(completed);

-- ===========================================
-- Step 5: Create a Function to Auto-Update 'updated_at'
-- ===========================================
-- This function automatically updates the 'updated_at' column
-- whenever a row is modified. This is a common pattern in production databases.

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- ===========================================
-- Step 6: Create a Trigger to Call the Function
-- ===========================================
-- A trigger automatically runs the function before any UPDATE operation.
-- This ensures 'updated_at' is always accurate without manual intervention.

DROP TRIGGER IF EXISTS update_todos_updated_at ON todos;

CREATE TRIGGER update_todos_updated_at
    BEFORE UPDATE ON todos
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ===========================================
-- Step 7: Insert Sample Data (Optional)
-- ===========================================
-- Uncomment the lines below to add some test todos:

-- INSERT INTO todos (title, description) VALUES
--     ('Learn Node.js', 'Complete the Node.js fundamentals course'),
--     ('Build Todo API', 'Create a REST API with Express and PostgreSQL'),
--     ('Practice SQL', 'Write queries for CRUD operations');

-- ===========================================
-- Verification
-- ===========================================
-- After running this script, you can verify the table was created:
-- SELECT * FROM todos;
-- 
-- Or check the table structure:
-- \d todos

-- Success message
DO $$
BEGIN
    RAISE NOTICE '✅ Database initialization complete!';
    RAISE NOTICE 'Table "todos" is ready to use.';
END $$;
