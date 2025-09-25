const { fallbackQuery } = require('../config/database');
const bcrypt = require('bcryptjs');

class User {
  static async create(userData) {
    const { name, email, password, age } = userData;
    
    try {
      console.log('🔧 User.create called with:', { name, email, age: age || 'not provided' });
      
      // Hash password
      const saltRounds = 10;
      const hashedPassword = await bcrypt.hash(password, saltRounds);
      console.log('✅ Password hashed successfully');
      
      // Insert user into database
      const insertQuery = `
        INSERT INTO users (full_name, email, password, age, created_at, updated_at, is_google_user)
        VALUES ($1, $2, $3, $4, NOW(), NOW(), false)
        RETURNING id, full_name as name, email, created_at;
      `;
      
      console.log('📝 Executing query:', insertQuery.replace(/\s+/g, ' ').trim());
      console.log('📝 With parameters:', [name, email, '[HIDDEN]', age || null]);
      
      const result = await fallbackQuery(insertQuery, [name, email, hashedPassword, age || null]);
      console.log('✅ Query result:', result.rows[0]);
      
      return result.rows[0];
    } catch (error) {
      console.error('❌ Error in User.create:', error.message);
      throw error;
    }
  }
  
  static async findByEmail(email) {
    try {
      const query = 'SELECT id, full_name as name, email, password, age, created_at, updated_at, is_google_user FROM users WHERE email = $1';
      const result = await fallbackQuery(query, [email]);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }
  
  static async findById(id) {
    try {
      const query = 'SELECT id, full_name as name, email, age, created_at, updated_at, is_google_user FROM users WHERE id = $1';
      const result = await fallbackQuery(query, [id]);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }
  
  static async validatePassword(plainPassword, hashedPassword) {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }
}

module.exports = User;
