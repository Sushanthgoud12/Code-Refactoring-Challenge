const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');

// Create database connection
const db = new sqlite3.Database('./users.db', (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
    process.exit(1);
  }
  console.log('Connected to SQLite database');
});

// Initialize database
async function initializeDatabase() {
  try {
    // Create users table with improved schema
    const createTableQuery = `
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `;

    db.run(createTableQuery, (err) => {
      if (err) {
        console.error('Error creating table:', err.message);
        return;
      }
      console.log('Users table created successfully');

      // Check if sample data already exists
      db.get('SELECT COUNT(*) as count FROM users', (err, row) => {
        if (err) {
          console.error('Error checking existing data:', err.message);
          return;
        }

        if (row.count === 0) {
          insertSampleData();
        } else {
          console.log('Sample data already exists');
          db.close();
        }
      });
    });
  } catch (error) {
    console.error('Database initialization error:', error);
    db.close();
  }
}

async function insertSampleData() {
  const sampleUsers = [
    {
      name: 'John Doe',
      email: 'john@example.com',
      password: 'password123'
    },
    {
      name: 'Jane Smith',
      email: 'jane@example.com',
      password: 'secret456'
    },
    {
      name: 'Bob Johnson',
      email: 'bob@example.com',
      password: 'qwerty789'
    },
    {
      name: 'Alice Brown',
      email: 'alice@example.com',
      password: 'alice123'
    },
    {
      name: 'Charlie Wilson',
      email: 'charlie@example.com',
      password: 'charlie456'
    }
  ];

  console.log('Inserting sample data...');

  for (const user of sampleUsers) {
    try {
      const hashedPassword = await bcrypt.hash(user.password, 12);
      
      const insertQuery = `
        INSERT INTO users (name, email, password, created_at) 
        VALUES (?, ?, ?, datetime('now'))
      `;

      db.run(insertQuery, [user.name, user.email, hashedPassword], function(err) {
        if (err) {
          console.error(`Error inserting user ${user.name}:`, err.message);
        } else {
          console.log(`User ${user.name} created with ID: ${this.lastID}`);
        }
      });
    } catch (error) {
      console.error(`Error hashing password for ${user.name}:`, error);
    }
  }

  // Wait a bit for all inserts to complete
  setTimeout(() => {
    console.log('Database initialization completed successfully!');
    console.log('Sample users created:');
    console.log('- john@example.com (password: password123)');
    console.log('- jane@example.com (password: secret456)');
    console.log('- bob@example.com (password: qwerty789)');
    console.log('- alice@example.com (password: alice123)');
    console.log('- charlie@example.com (password: charlie456)');
    db.close();
  }, 1000);
}

// Run initialization
initializeDatabase(); 