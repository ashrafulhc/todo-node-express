# Todo REST API

A simple, beginner-friendly Todo REST API built with Node.js, Express.js, and PostgreSQL.

This project demonstrates clean architecture and industry best practices while remaining easy to understand and extend.

## Features

- RESTful API design
- Clean layered architecture (Routes → Controllers → Services → Repositories)
- Raw SQL queries with parameterized statements (SQL injection protection)
- Input validation with express-validator
- Global error handling
- Connection pooling for efficient database access
- Comprehensive code documentation

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** PostgreSQL
- **Validation:** express-validator
- **Other:** cors, morgan, dotenv

## Project Structure

```
todo-node-express/
├── src/
│   ├── config/
│   │   └── database.js       # PostgreSQL connection pool
│   ├── controllers/
│   │   └── todoController.js # HTTP request/response handling
│   ├── middleware/
│   │   └── errorHandler.js   # Global error handling
│   ├── repositories/
│   │   └── todoRepository.js # Database operations (raw SQL)
│   ├── routes/
│   │   ├── index.js          # Route aggregator
│   │   └── todoRoutes.js     # Todo endpoint definitions
│   ├── services/
│   │   └── todoService.js    # Business logic
│   ├── utils/
│   │   └── ApiError.js       # Custom error class
│   └── app.js                # Express app configuration
├── scripts/
│   └── init-db.sql           # Database schema
├── .env.example              # Environment template
├── .gitignore
├── package.json
├── README.md
└── server.js                 # Application entry point
```

## Prerequisites

Before you begin, ensure you have the following installed:

- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [PostgreSQL](https://www.postgresql.org/download/) (v13 or higher)

## Getting Started

### 1. Clone the Repository

```bash
cd todo-node-express
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Environment Variables

Create a `.env` file based on the example:

```bash
cp .env.example .env
```

Edit `.env` with your database credentials:

**For macOS (Homebrew PostgreSQL):**
```env
PORT=3000
NODE_ENV=development
DB_HOST=localhost
DB_PORT=5432
DB_NAME=todo_db
DB_USER=your_mac_username    # Usually your system username (run 'whoami' to find it)
DB_PASSWORD=                  # Leave empty if no password is set
```

**For Linux/Windows:**
```env
PORT=3000
NODE_ENV=development
DB_HOST=localhost
DB_PORT=5432
DB_NAME=todo_db
DB_USER=postgres              # Or your PostgreSQL username
DB_PASSWORD=your_password_here
```

**Finding your PostgreSQL username:**
- **macOS (Homebrew):** Usually your system username. Run `whoami` in terminal to find it.
- **Linux/Windows:** Often `postgres` by default, or check your PostgreSQL installation.

**Note:** If you get "role does not exist" error, your `DB_USER` is incorrect. Check your actual PostgreSQL username.

### 4. Set Up the Database

First, create the database:

**For macOS (Homebrew):**
```bash
# Find your PostgreSQL username (usually your system username)
whoami

# Create the database (replace 'your_username' with the output from whoami)
createdb todo_db

# Or using psql:
psql -d postgres -c "CREATE DATABASE todo_db;"
```

**For Linux/Windows:**
```bash
# Connect to PostgreSQL
psql -U postgres

# Create the database
CREATE DATABASE todo_db;

# Exit psql
\q
```

Then, run the initialization script:

**For macOS (Homebrew):**
```bash
# Replace 'your_username' with your actual PostgreSQL username
psql -d todo_db -f scripts/init-db.sql
```

**For Linux/Windows:**
```bash
psql -U postgres -d todo_db -f scripts/init-db.sql
```

### 5. Start the Server

Development mode (auto-restarts on file changes):

```bash
npm run dev
```

Production mode:

```bash
npm start
```

The server will start at `http://localhost:3000`

## API Endpoints

### Health Check

```
GET /api/health
```

Verifies the API is running.

**Response:**

```json
{
  "success": true,
  "message": "API is running",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### Get All Todos

```
GET /api/todos
```

Returns all todos sorted by creation date (newest first).

**Response:**

```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "id": 2,
      "title": "Build Todo API",
      "description": "Create a REST API with Express",
      "completed": false,
      "created_at": "2024-01-15T10:30:00.000Z",
      "updated_at": "2024-01-15T10:30:00.000Z"
    },
    {
      "id": 1,
      "title": "Learn Node.js",
      "description": null,
      "completed": true,
      "created_at": "2024-01-15T10:00:00.000Z",
      "updated_at": "2024-01-15T10:15:00.000Z"
    }
  ]
}
```

### Get Single Todo

```
GET /api/todos/:id
```

Returns a single todo by ID.

**Response:**

```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "Learn Node.js",
    "description": "Complete the basics tutorial",
    "completed": false,
    "created_at": "2024-01-15T10:00:00.000Z",
    "updated_at": "2024-01-15T10:00:00.000Z"
  }
}
```

**Error Response (404):**

```json
{
  "success": false,
  "message": "Todo with ID 999 not found"
}
```

### Create Todo

```
POST /api/todos
Content-Type: application/json
```

Creates a new todo.

**Request Body:**

```json
{
  "title": "Learn PostgreSQL",
  "description": "Study SQL queries and database design"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| title | string | Yes | The todo title (max 255 characters) |
| description | string | No | Optional description |

**Response (201 Created):**

```json
{
  "success": true,
  "message": "Todo created successfully",
  "data": {
    "id": 3,
    "title": "Learn PostgreSQL",
    "description": "Study SQL queries and database design",
    "completed": false,
    "created_at": "2024-01-15T11:00:00.000Z",
    "updated_at": "2024-01-15T11:00:00.000Z"
  }
}
```

### Update Todo

```
PUT /api/todos/:id
Content-Type: application/json
```

Updates an existing todo. All fields are optional.

**Request Body:**

```json
{
  "title": "Learn PostgreSQL (Updated)",
  "completed": true
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| title | string | No | New title |
| description | string | No | New description |
| completed | boolean | No | Mark as completed/incomplete |

**Response:**

```json
{
  "success": true,
  "message": "Todo updated successfully",
  "data": {
    "id": 3,
    "title": "Learn PostgreSQL (Updated)",
    "description": "Study SQL queries and database design",
    "completed": true,
    "created_at": "2024-01-15T11:00:00.000Z",
    "updated_at": "2024-01-15T11:30:00.000Z"
  }
}
```

### Delete Todo

```
DELETE /api/todos/:id
```

Deletes a todo.

**Response:**

```json
{
  "success": true,
  "message": "Todo deleted successfully",
  "data": {
    "id": 3,
    "title": "Learn PostgreSQL (Updated)",
    "description": "Study SQL queries and database design",
    "completed": true,
    "created_at": "2024-01-15T11:00:00.000Z",
    "updated_at": "2024-01-15T11:30:00.000Z"
  }
}
```

## Error Handling

All errors follow a consistent format:

```json
{
  "success": false,
  "message": "Error description here"
}
```

### Common HTTP Status Codes

| Code | Meaning | Example |
|------|---------|---------|
| 200 | Success | Successful GET, PUT, DELETE |
| 201 | Created | Successful POST |
| 400 | Bad Request | Invalid input data |
| 404 | Not Found | Todo doesn't exist |
| 500 | Server Error | Database connection failed |

## Testing with cURL

### Create a Todo

```bash
curl -X POST http://localhost:3000/api/todos \
  -H "Content-Type: application/json" \
  -d '{"title": "Test todo", "description": "Created via cURL"}'
```

### Get All Todos

```bash
curl http://localhost:3000/api/todos
```

### Get Single Todo

```bash
curl http://localhost:3000/api/todos/1
```

### Update a Todo

```bash
curl -X PUT http://localhost:3000/api/todos/1 \
  -H "Content-Type: application/json" \
  -d '{"completed": true}'
```

### Delete a Todo

```bash
curl -X DELETE http://localhost:3000/api/todos/1
```

## Architecture Overview

This project follows a **layered architecture** pattern:

```
HTTP Request
    ↓
┌─────────────┐
│   Routes    │  Define endpoints and HTTP methods
└─────────────┘
    ↓
┌─────────────┐
│ Controllers │  Handle requests, validate input, send responses
└─────────────┘
    ↓
┌─────────────┐
│  Services   │  Business logic and rules
└─────────────┘
    ↓
┌─────────────┐
│Repositories │  Database operations (SQL queries)
└─────────────┘
    ↓
Database
```

### Why This Architecture?

1. **Separation of Concerns:** Each layer has one job
2. **Testability:** Layers can be tested independently
3. **Maintainability:** Changes in one layer don't affect others
4. **Scalability:** Easy to add features without breaking existing code

## Learn More

Each file contains detailed comments explaining:
- What the code does
- Why it's structured that way
- Best practices being followed

Start with `server.js` and follow the imports to understand the flow.

## Next Steps

Ideas for extending this project:

1. **Add User Authentication:** Implement JWT-based auth
2. **Add Categories:** Create a categories table and relate todos
3. **Add Pagination:** Handle large numbers of todos
4. **Add Search:** Filter todos by title
5. **Add Due Dates:** Track when todos are due
6. **Write Tests:** Add unit and integration tests

## License

ISC
