const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

const testLogin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    const user = await User.findOne({ email: 'blackbeard444@devil.com' }).select('+password +loginAttempts +lockUntil');
    
    if (!user) {
      console.log('User not found');
      return;
    }

    console.log('User found:', {
      email: user.email,
      role: user.role,
      isVerified: user.isVerified,
      loginAttempts: user.loginAttempts,
      lockUntil: user.lockUntil,
      isLocked: user.isLocked()
    });

    const isMatch = await user.matchPassword('Admin123!');
    console.log('Password match:', isMatch);

    if (isMatch) {
      const token = user.getSignedJwtToken();
      console.log('JWT Token generated:', !!token);
      console.log('Login successful!');
    }

  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    mongoose.connection.close();
  }
};

testLogin();