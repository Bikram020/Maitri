const { Pool } = require('pg');
require('dotenv').config();

// In-memory storage as fallback
let inMemoryUsers = [];

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

let dbConnected = false;

// Test the connection
pool.connect((err, client, release) => {
  if (err) {
    console.error('❌ Error connecting to PostgreSQL database:', err.message);
    console.log('⚠️  Falling back to in-memory storage for development');
    dbConnected = false;
    return;
  }
  console.log('✅ Connected to PostgreSQL database');
  dbConnected = true;
  release();
});

// Create users table if it doesn't exist
const createUsersTable = async () => {
  if (!dbConnected) return;
  
  const createTableQuery = `
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(100) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `;
  
  try {
    await pool.query(createTableQuery);
    console.log('✅ Users table ready');
  } catch (err) {
    console.error('Error creating users table:', err.message);
    dbConnected = false;
  }
};

createUsersTable();

// Fallback query function that uses in-memory storage if DB is not available
const fallbackQuery = async (query, params = []) => {
  if (dbConnected) {
    try {
      return await pool.query(query, params);
    } catch (err) {
      console.error('Database query failed, falling back to in-memory storage:', err.message);
      dbConnected = false;
    }
  }
  
  // In-memory implementation
  if (query.includes('INSERT INTO users')) {
    const [name, email, password] = params;
    const newUser = {
      id: inMemoryUsers.length + 1,
      name,
      email,
      password,
      created_at: new Date()
    };
    
    // Check if email already exists
    if (inMemoryUsers.find(user => user.email === email)) {
      throw new Error('User with this email already exists');
    }
    
    inMemoryUsers.push(newUser);
    console.log('📝 User saved to in-memory storage:', { id: newUser.id, name: newUser.name, email: newUser.email });
    return { rows: [newUser] };
  } else if (query.includes('SELECT') && query.includes('email')) {
    const email = params[0];
    const user = inMemoryUsers.find(user => user.email === email);
    return { rows: user ? [user] : [] };
  } else if (query.includes('SELECT') && query.includes('id')) {
    const id = params[0];
    const user = inMemoryUsers.find(user => user.id === parseInt(id));
    return { rows: user ? [user] : [] };
  }
  
  return { rows: [] };
};

module.exports = { pool, fallbackQuery, isConnected: () => dbConnected };
