const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

mongoose.connect(process.env.MONGO_URI || 'mongodb://admin:password@localhost:27017/ai-automation?authSource=admin')
  .then(async () => {
    console.log('MongoDB connected');
    
    // Create test user
    const testUser = await User.findOne({ email: 'test@example.com' });
    if (!testUser) {
      await User.create({
        name: 'Test User',
        email: 'test@example.com',
        phone: '1234567890',
        password: 'password123',
        role: 'business_owner',
        isVerified: true
      });
      console.log('✓ Test user created: test@example.com / password123');
    } else {
      console.log('✓ Test user already exists');
    }

    // Create admin user
    const adminUser = await User.findOne({ email: 'admin@example.com' });
    if (!adminUser) {
      await User.create({
        name: 'Admin User',
        email: 'admin@example.com',
        phone: '9876543210',
        password: 'admin123',
        role: 'admin',
        isVerified: true
      });
      console.log('✓ Admin user created: admin@example.com / admin123');
    } else {
      console.log('✓ Admin user already exists');
    }

    process.exit(0);
  })
  .catch(err => {
    console.error('Error:', err);
    process.exit(1);
  });
