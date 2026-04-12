const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Lead = require('./models/Lead');
const Conversation = require('./models/Conversation');

dotenv.config();

const seedData = async () => {
  try {
    // Connect to MongoDB
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is not defined in .env file');
    }
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Find the admin user (created by create-admin.js)
    // Using the email defined in your create-admin.js script
    const adminEmail = 'blackbeard@daredevil0101a@gmail.drg';
    let user = await User.findOne({ email: adminEmail });

    if (!user) {
      console.log(`Admin user (${adminEmail}) not found. Checking for any user...`);
      user = await User.findOne();
    }

    if (!user) {
      console.error('No users found. Please run "node create-admin.js" first.');
      process.exit(1);
    }

    console.log(`Seeding data for user: ${user.name} (${user.email})`);

    // Clear existing data for this user to avoid duplicates on re-runs
    await Lead.deleteMany({ userId: user._id });
    await Conversation.deleteMany({ userId: user._id });
    console.log('Cleared existing leads and conversations.');

    const leads = [];
    const conversations = [];
    const now = new Date();

    // Generate data for the last 30 days
    for (let i = 0; i < 30; i++) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      
      // Randomize time within the day
      date.setHours(Math.floor(Math.random() * 24));
      date.setMinutes(Math.floor(Math.random() * 60));

      // Generate 0-8 leads per day
      const numLeads = Math.floor(Math.random() * 9);
      for (let j = 0; j < numLeads; j++) {
        const sources = ['website', 'referral', 'social', 'email', 'other'];
        const statuses = ['new', 'contacted', 'qualified', 'converted', 'lost'];
        const companies = ['Tech Corp', 'Digital Solutions', 'Innovation Labs', 'Smart Systems', 'Future Tech'];
        
        leads.push({
          userId: user._id,
          name: `Lead ${i}-${j}`,
          email: `lead-${i}-${j}@test.com`,
          phone: `+1-555-${String(i).padStart(3, '0')}-${String(j).padStart(4, '0')}`,
          company: companies[Math.floor(Math.random() * companies.length)],
          status: statuses[Math.floor(Math.random() * statuses.length)],
          source: sources[Math.floor(Math.random() * sources.length)],
          score: Math.floor(Math.random() * 50) + 50,
          value: Math.floor(Math.random() * 5000) + 500,
          tags: ['prospect', 'qualified'].slice(0, Math.floor(Math.random() * 3)),
          notes: `Generated lead for testing purposes`,
          createdAt: new Date(date.getTime() + Math.random() * 100000)
        });
      }

      // Generate 10-30 conversations per day
      const numConvos = Math.floor(Math.random() * 21) + 10;
      for (let k = 0; k < numConvos; k++) {
        const platforms = ['web', 'mobile', 'whatsapp', 'sms', 'email'];
        const sentiments = ['positive', 'neutral', 'negative'];
        const statuses = ['active', 'resolved', 'archived'];
        
        conversations.push({
          userId: user._id,
          platform: platforms[Math.floor(Math.random() * platforms.length)],
          messages: [
            { sender: 'user', content: 'Hello, I need help', timestamp: date },
            { sender: 'bot', content: 'Hi! How can I assist you today?', timestamp: new Date(date.getTime() + 1000) },
            { sender: 'user', content: 'I want to know about your services', timestamp: new Date(date.getTime() + 5000) },
            { sender: 'bot', content: 'We offer AI-powered automation solutions for SMEs', timestamp: new Date(date.getTime() + 7000) }
          ],
          sentiment: sentiments[Math.floor(Math.random() * sentiments.length)],
          status: statuses[Math.floor(Math.random() * statuses.length)],
          tags: ['support', 'inquiry'].slice(0, Math.floor(Math.random() * 3)),
          createdAt: new Date(date.getTime() + Math.random() * 100000)
        });
      }
    }

    await Lead.insertMany(leads);
    await Conversation.insertMany(conversations);

    console.log(`Successfully seeded ${leads.length} leads and ${conversations.length} conversations.`);
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();