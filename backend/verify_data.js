const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Lead = require('./models/Lead');
const Conversation = require('./models/Conversation');

dotenv.config();

const verifyData = async () => {
  try {
    // Connect to MongoDB
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is not defined in .env file');
    }
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Find the admin user
    const adminEmail = 'blackbeard@daredevil0101a@gmail.drg';
    const user = await User.findOne({ email: adminEmail });

    if (!user) {
      console.error(`Admin user (${adminEmail}) not found.`);
      process.exit(1);
    }

    // Count documents
    const leadCount = await Lead.countDocuments({ userId: user._id });
    const conversationCount = await Conversation.countDocuments({ userId: user._id });
    
    console.log('\n--- Data Verification Report ---');
    console.log(`User: ${user.name} (${user.email})`);
    console.log(`Total Leads: ${leadCount}`);
    console.log(`Total Conversations: ${conversationCount}`);

    if (leadCount > 0 && conversationCount > 0) {
        console.log('\n✅ SUCCESS: Database is seeded with data.');
    } else {
        console.log('\n❌ FAILURE: No data found for this user.');
    }

    process.exit(0);
  } catch (error) {
    console.error('Error verifying data:', error);
    process.exit(1);
  }
};

verifyData();