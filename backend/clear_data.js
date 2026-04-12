const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Lead = require('./models/Lead');
const Conversation = require('./models/Conversation');

dotenv.config();

const clearData = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is not defined in .env file');
    }
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    const adminEmail = 'blackbeard@daredevil0101a@gmail.drg';
    const user = await User.findOne({ email: adminEmail });

    if (!user) {
      console.log('Admin user not found.');
      process.exit(1);
    }

    const leadsResult = await Lead.deleteMany({ userId: user._id });
    const convosResult = await Conversation.deleteMany({ userId: user._id });

    console.log(`Deleted ${leadsResult.deletedCount} leads.`);
    console.log(`Deleted ${convosResult.deletedCount} conversations.`);
    console.log('Data cleared successfully.');

    process.exit(0);
  } catch (error) {
    console.error('Error clearing data:', error);
    process.exit(1);
  }
};

clearData();