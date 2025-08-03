# User Management API - Node.js Refactor

A modern, secure user management API built with Node.js, Express, and SQLite. This is a complete refactor of the original Python Flask application with significant security and architectural improvements.

## 🚀 Features

### Security Improvements
- **Password Hashing**: All passwords are hashed using bcrypt
- **JWT Authentication**: Secure token-based authentication
- **SQL Injection Protection**: Parameterized queries prevent SQL injection
- **Input Validation**: Comprehensive validation using express-validator
- **Rate Limiting**: Protection against brute force attacks
- **Security Headers**: Helmet.js for security headers
- **CORS Protection**: Cross-origin resource sharing protection

### API Features
- ✅ User registration with validation
- ✅ Secure login with JWT tokens
- ✅ Get all users (authenticated)
- ✅ Get user by ID (authenticated)
- ✅ Update user information (authenticated)
- ✅ Delete user (authenticated)
- ✅ Search users by name (authenticated)
- ✅ Proper error handling and responses
- ✅ Input sanitization and validation

## 📋 Prerequisites

- Node.js 16+ installed
- npm or yarn package manager

## 🛠️ Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Initialize the database:**
   ```bash
   npm run init-db
   ```

3. **Start the server:**
   ```bash
   # Development mode with auto-reload
   npm run dev
   
   # Production mode
   npm start
   ```

The server will start on `http://localhost:3000`

## 🔧 Configuration

Create a `.env` file in the root directory:

```env
PORT=3000
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
NODE_ENV=development
```

## 📚 API Documentation

### Base URL
```
http://localhost:3000
```

### Authentication
Most endpoints require authentication. Include the JWT token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

### Endpoints

#### 1. Get API Info
```http
GET /
```
Returns API documentation and available endpoints.

#### 2. User Registration
```http
POST /users
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "message": "User created successfully",
  "userId": 1
}
```

#### 3. User Login
```http
POST /login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

#### 4. Get All Users (Authenticated)
```http
GET /users
Authorization: Bearer <jwt-token>
```

**Response:**
```json
{
  "users": [
    {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "created_at": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

#### 5. Get User by ID (Authenticated)
```http
GET /users/:id
Authorization: Bearer <jwt-token>
```

#### 6. Update User (Authenticated)
```http
PUT /users/:id
Authorization: Bearer <jwt-token>
Content-Type: application/json

{
  "name": "John Updated",
  "email": "john.updated@example.com"
}
```

#### 7. Delete User (Authenticated)
```http
DELETE /users/:id
Authorization: Bearer <jwt-token>
```

#### 8. Search Users (Authenticated)
```http
GET /search?name=john
Authorization: Bearer <jwt-token>
```

## 🔒 Security Features

### Password Security
- Passwords are hashed using bcrypt 
- No plain text passwords stored in database

### Authentication
- JWT tokens with 24-hour expiration
- Secure token verification middleware
- Protected routes require valid tokens

### Input Validation
- Email format validation
- Password strength requirements (minimum 6 characters)
- Name length validation (2-50 characters)
- SQL injection prevention through parameterized queries

### Rate Limiting
- 100 requests per 15 minutes per IP address
- Prevents brute force attacks

### Security Headers
- Helmet.js provides security headers
- CORS protection enabled
- XSS protection

## 🗄️ Database Schema

```sql
CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

## 🧪 Testing the API

### Using curl

1. **Create a new user:**
   ```bash
   curl -X POST http://localhost:3000/users \
     -H "Content-Type: application/json" \
     -d '{"name":"Test User","email":"test@example.com","password":"password123"}'
   ```

2. **Login:**
   ```bash
   curl -X POST http://localhost:3000/login \
     -H "Content-Type: application/json" \
     -d '{"email":"test@example.com","password":"password123"}'
   ```

3. **Get all users (with token):**
   ```bash
   curl -X GET http://localhost:3000/users \
     -H "Authorization: Bearer YOUR_JWT_TOKEN"
   ```

### Sample Users
The database is initialized with these sample users:
- `john@example.com` / `password123`
- `jane@example.com` / `secret456`
- `bob@example.com` / `qwerty789`
- `alice@example.com` / `alice123`
- `charlie@example.com` / `charlie456`

## 🚨 Error Handling

The API returns consistent error responses:

```json
{
  "error": "Error message",
  "details": [] // For validation errors
}
```

Common HTTP status codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (invalid credentials)
- `403` - Forbidden (invalid token)
- `404` - Not Found
- `409` - Conflict (duplicate email)
- `500` - Internal Server Error

## 🔄 Migration from Python

### Key Improvements Made:

1. **Security:**
   - Fixed SQL injection vulnerabilities
   - Added password hashing
   - Implemented JWT authentication
   - Added input validation and sanitization

2. **Architecture:**
   - Proper error handling
   - Consistent JSON responses
   - Middleware-based authentication
   - Environment configuration

3. **Code Quality:**
   - Modular structure
   - Better separation of concerns
   - Comprehensive validation
   - Proper logging

4. **Performance:**
   - Connection pooling
   - Rate limiting
   - Optimized queries

## 📦 Dependencies

- **express**: Web framework
- **bcryptjs**: Password hashing
- **jsonwebtoken**: JWT authentication
- **sqlite3**: Database
- **express-validator**: Input validation
- **cors**: Cross-origin resource sharing
- **helmet**: Security headers
- **express-rate-limit**: Rate limiting
- **dotenv**: Environment variables

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details