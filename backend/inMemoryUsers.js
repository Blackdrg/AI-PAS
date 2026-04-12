// In-memory user store for testing without MongoDB
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const users = new Map();

// Create default test users
const createDefaultUsers = async () => {
  const salt = await bcrypt.genSalt(10);
  
  users.set('test@example.com', {
    id: '1',
    name: 'Test User',
    email: 'test@example.com',
    phone: '1234567890',
    password: await bcrypt.hash('password123', salt),
    role: 'business_owner',
    isVerified: true
  });

  users.set('admin@example.com', {
    id: '2',
    name: 'Admin User',
    email: 'admin@example.com',
    phone: '9876543210',
    password: await bcrypt.hash('admin123', salt),
    role: 'admin',
    isVerified: true
  });

  console.log('✓ In-memory test users created');
  console.log('  - test@example.com / password123');
  console.log('  - admin@example.com / admin123');
};

createDefaultUsers();

const findUserByEmail = (email) => {
  return users.get(email);
};

const verifyPassword = async (inputPassword, hashedPassword) => {
  return await bcrypt.compare(inputPassword, hashedPassword);
};

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET || 'your-super-secret-jwt-key', {
    expiresIn: '30d'
  });
};

module.exports = {
  findUserByEmail,
  verifyPassword,
  generateToken,
  users
};
