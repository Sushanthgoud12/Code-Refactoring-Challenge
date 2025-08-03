const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const sqlite3 = require('sqlite3').verbose();
const { body, validationResult, param } = require('express-validator');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// Database setup
const db = new sqlite3.Database('./users.db', (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('Connected to SQLite database');
  }
});

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use(limiter);

// Validation middleware
const validateUser = [
  body('name').trim().isLength({ min: 2, max: 50 }).withMessage('Name must be between 2 and 50 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Must be a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
];

const validateLogin = [
  body('email').isEmail().normalizeEmail().withMessage('Must be a valid email'),
  body('password').notEmpty().withMessage('Password is required')
];

// Authentication middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Error handling middleware
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      error: 'Validation failed', 
      details: errors.array() 
    });
  }
  next();
};

// Routes
app.get('/', (req, res) => {
  res.json({ 
    message: 'User Management System API',
    version: '1.0.0',
    endpoints: {
      'GET /users': 'Get all users (requires auth)',
      'GET /users/:id': 'Get user by ID (requires auth)',
      'POST /users': 'Create new user',
      'PUT /users/:id': 'Update user (requires auth)',
      'DELETE /users/:id': 'Delete user (requires auth)',
      'GET /search': 'Search users by name (requires auth)',
      'POST /login': 'User login'
    }
  });
});

// Get all users
app.get('/users', authenticateToken, (req, res) => {
  const query = 'SELECT id, name, email, created_at FROM users';
  
  db.all(query, [], (err, rows) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ error: 'Internal server error' });
    }
    res.json({ users: rows });
  });
});

// Get user by ID
app.get('/users/:id', authenticateToken, param('id').isInt().withMessage('User ID must be an integer'), handleValidationErrors, (req, res) => {
  const userId = req.params.id;
  const query = 'SELECT id, name, email, created_at FROM users WHERE id = ?';
  
  db.get(query, [userId], (err, row) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ error: 'Internal server error' });
    }
    
    if (!row) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json({ user: row });
  });
});

// Create new user
app.post('/users', validateUser, handleValidationErrors, async (req, res) => {
  const { name, email, password } = req.body;
  
  try {
    // Check if user already exists
    db.get('SELECT id FROM users WHERE email = ?', [email], async (err, row) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ error: 'Internal server error' });
      }
      
      if (row) {
        return res.status(409).json({ error: 'User with this email already exists' });
      }
      
      // Hash password
      const hashedPassword = await bcrypt.hash(password, 12);
      
      // Insert new user
      const query = 'INSERT INTO users (name, email, password, created_at) VALUES (?, ?, ?, datetime("now"))';
      db.run(query, [name, email, hashedPassword], function(err) {
        if (err) {
          console.error('Database error:', err);
          return res.status(500).json({ error: 'Internal server error' });
        }
        
        res.status(201).json({ 
          message: 'User created successfully',
          userId: this.lastID 
        });
      });
    });
  } catch (error) {
    console.error('Password hashing error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update user
app.put('/users/:id', authenticateToken, param('id').isInt().withMessage('User ID must be an integer'), handleValidationErrors, (req, res) => {
  const userId = req.params.id;
  const { name, email } = req.body;
  
  // Validate update data
  if (!name && !email) {
    return res.status(400).json({ error: 'At least name or email must be provided' });
  }
  
  let query = 'UPDATE users SET ';
  const params = [];
  
  if (name) {
    query += 'name = ?';
    params.push(name);
  }
  
  if (email) {
    if (params.length > 0) query += ', ';
    query += 'email = ?';
    params.push(email);
  }
  
  query += ' WHERE id = ?';
  params.push(userId);
  
  db.run(query, params, function(err) {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ error: 'Internal server error' });
    }
    
    if (this.changes === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json({ message: 'User updated successfully' });
  });
});

// Delete user
app.delete('/users/:id', authenticateToken, param('id').isInt().withMessage('User ID must be an integer'), handleValidationErrors, (req, res) => {
  const userId = req.params.id;
  const query = 'DELETE FROM users WHERE id = ?';
  
  db.run(query, [userId], function(err) {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ error: 'Internal server error' });
    }
    
    if (this.changes === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json({ message: 'User deleted successfully' });
  });
});

// Search users
app.get('/search', authenticateToken, (req, res) => {
  const { name } = req.query;
  
  if (!name) {
    return res.status(400).json({ error: 'Name parameter is required' });
  }
  
  const query = 'SELECT id, name, email, created_at FROM users WHERE name LIKE ?';
  const searchTerm = `%${name}%`;
  
  db.all(query, [searchTerm], (err, rows) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ error: 'Internal server error' });
    }
    
    res.json({ users: rows });
  });
});

// Login
app.post('/login', validateLogin, handleValidationErrors, (req, res) => {
  const { email, password } = req.body;
  
  const query = 'SELECT id, name, email, password FROM users WHERE email = ?';
  
  db.get(query, [email], async (err, row) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ error: 'Internal server error' });
    }
    
    if (!row) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    try {
      const isValidPassword = await bcrypt.compare(password, row.password);
      
      if (!isValidPassword) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }
      
      // Generate JWT token
      const token = jwt.sign(
        { userId: row.id, email: row.email },
        JWT_SECRET,
        { expiresIn: '24h' }
      );
      
      res.json({
        message: 'Login successful',
        token,
        user: {
          id: row.id,
          name: row.name,
          email: row.email
        }
      });
    } catch (error) {
      console.error('Password comparison error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`API Documentation: http://localhost:${PORT}`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  db.close((err) => {
    if (err) {
      console.error('Error closing database:', err.message);
    } else {
      console.log('Database connection closed');
    }
    process.exit(0);
  });
}); 