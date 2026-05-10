const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

const createAdmin = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);

    console.log('Connected to MongoDB');

    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: 'blackbeard.deg444@dragon.drk' });
    if (existingAdmin) {
      console.log('Admin user already exists');
      console.log('Email: blackbeard.deg444@dragon.drk');
      console.log('Password: Admin123!');
      process.exit(0);
    }

    // Create admin user
    const admin = new User({
      name: 'Admin User',
      email: 'blackbeard.deg444@dragon.drk',
      phone: '+9876543210',
      password: 'Admin123!',
      role: 'admin',
      isVerified: true,
    });

    await admin.save();

    console.log('Admin user created successfully');
    console.log('Email: blackbeard.deg444@dragon.drk');
    console.log('Password: Admin123!');
    console.log('Role: admin');

  } catch (error) {
    console.error('Error creating admin:', error);
  } finally {
    mongoose.connection.close();
  }
};

createAdmin();
