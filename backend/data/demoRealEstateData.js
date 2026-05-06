/**
 * Real Estate Demo Data Seeder
 * Creates sample leads, users, and automation data for demo/testing
 */

const { v4: uuidv4 } = require('uuid');

// Sample real estate leads (50 leads)
const demoNames = [
  'Rahul Sharma', 'Priya Singh', 'Amit Patel', 'Neha Gupta', 'Vikram Kumar',
  'Sneha Reddy', 'Rajesh Khanna', 'Kavita Menon', 'Arjun Das', 'Meera Shah',
  'Suresh Nair', 'Anita Joshi', 'Manoj Iyer', 'Pooja Verma', 'Rohit Agarwal',
  'Swati Saxena', 'Karan Malhotra', 'Ritu Bajaj', 'Nikhil Chopra', 'Deepika Rao',
  'Harish Bhatia', 'Shilpa Kulkarni', 'Gaurav Deshmukh', 'Monika Shinde', 'Ashish Pawar'
];

const cities = ['Mumbai', 'Bangalore', 'Delhi', 'Pune', 'Hyderabad', 'Chennai'];
const localities = {
  Mumbai: ['Bandra West', 'Andheri East', 'Worli', 'Juhu', 'Powai'],
  Bangalore: ['Whitefield', 'Indiranagar', 'Koramangala', 'HSR Layout', 'Marathahalli'],
  Delhi: ['Dwarka', 'Rohini', 'Saket', 'Vasant Kunj', 'Mayur Vihar'],
  Pune: ['Koregaon Park', 'Hinjewadi', 'Baner', 'Kharadi', 'Aundh'],
  Hyderabad: ['Gachibowli', 'Madhapur', 'Hitech City', 'Jubilee Hills', 'Banjara Hills'],
  Chennai: ['Adyar', 'Anna Nagar', 'Velachery', 'Egmore', 'Thompson Road']
};

const propertyTypes = ['1BHK', '2BHK', '3BHK', 'Villa'];
const transactionTypes = ['buy', 'rent'];
const readinessTimelines = ['Immediate', '1-3 months', '3-6 months', 'Exploring'];
const sources = ['magicbricks', '99acres', 'housing_com', 'website', 'referral', 'walk_in'];

/**
 * Generate a random phone number (Indian)
 */
function randomPhone() {
  return '+91' + Math.floor(7000000000 + Math.random() * 3000000000);
}

/**
 * Generate a random budget range
 */
function randomBudget(propertyType, city) {
  const basePrices = {
    Mumbai: { '1BHK': 15000000, '2BHK': 25000000, '3BHK': 40000000, 'Villa': 100000000 },
    Bangalore: { '1BHK': 8000000, '2BHK': 15000000, '3BHK': 25000000, 'Villa': 60000000 },
    Delhi: { '1BHK': 12000000, '2BHK': 20000000, '3BHK': 35000000, 'Villa': 80000000 },
    Pune: { '1BHK': 6000000, '2BHK': 10000000, '3BHK': 18000000, 'Villa': 40000000 },
    Hyderabad: { '1BHK': 5000000, '2BHK': 9000000, '3BHK': 15000000, 'Villa': 35000000 },
    Chennai: { '1BHK': 6000000, '2BHK': 11000000, '3BHK': 20000000, 'Villa': 45000000 }
  };

  const base = basePrices[city][propertyType];
  const variance = base * 0.3; // ±30%
  const min = Math.floor(base - variance);
  const max = Math.floor(base + variance);

  return { min, max };
}

/**
 * Generate a single demo lead
 */
function generateDemoLead(index, userId) {
  const name = demoNames[index % demoNames.length];
  const city = cities[Math.floor(Math.random() * cities.length)];
  const locality = localities[city][Math.floor(Math.random() * localities[city].length)];
  const propertyType = propertyTypes[Math.floor(Math.random() * propertyTypes.length)];
  const transactionType = transactionTypes[Math.floor(Math.random() * transactionTypes.length)];
  const timeline = readinessTimelines[Math.floor(Math.random() * readinessTimelines.length)];
  const source = sources[Math.floor(Math.random() * sources.length)];
  const budget = randomBudget(propertyType, city);

  // Determine status distribution (weighted)
  const statusRoll = Math.random();
  let status = 'new';
  if (statusRoll < 0.3) status = 'new';
  else if (statusRoll < 0.5) status = 'contacted';
  else if (statusRoll < 0.7) status = 'qualified';
  else if (statusRoll < 0.85) status = 'site_view_scheduled';
  else if (statusRoll < 0.95) status = 'site_view_completed';
  else if (statusRoll < 0.98) status = 'deal_closed';
  else status = 'dead_lead';

  // Generate realistic dates
  const createdAt = new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000);
  const lastWhatsAppAt = new Date(createdAt.getTime() + Math.random() * 2 * 60 * 60 * 1000);

  // Generate AI conversation history (3–8 messages)
  const conversationCount = Math.floor(Math.random() * 6) + 3;
  const conversationHistory = [];
  for (let i = 0; i < conversationCount; i++) {
    conversationHistory.push({
      message: i === 0 ? `Hi, I'm interested in a ${propertyType} in ${city}` : `Follow-up message ${i}`,
      sender: i === 0 ? 'lead' : (i % 2 === 0 ? 'ai' : 'agent'),
      timestamp: new Date(lastWhatsAppAt.getTime() - (conversationCount - i) * 60 * 60 * 1000)
    });
  }

  // Calculate engagement score
  const hasEngagement = conversationHistory.some(m => m.sender === 'lead' && m.message.includes('?'));

  return {
    userId,
    name,
    email: name.toLowerCase().replace(' ', '.') + '@gmail.com',
    phone: randomPhone(),
    propertyType,
    budget: { min: budget.min, max: budget.max },
    budgetDisplay: `₹${(budget.min / 100000).toFixed(0)}–${(budget.max / 100000).toFixed(0)} Lakhs`,
    location: { city, locality, area: locality },
    readinessTimeline: timeline,
    transactionType,
    propertyConfiguration: ['Unfurnished', 'Semi-furnished', 'Furnished'][Math.floor(Math.random() * 3)],
    status,
    score: Math.floor(Math.random() * 40) + 50, // 50-90
    scoreBreakdown: {
      budgetMatch: Math.floor(Math.random() * 20),
      timelineMatch: Math.floor(Math.random() * 15),
      engagementLevel: hasEngagement ? Math.floor(Math.random() * 15) + 10 : Math.floor(Math.random() * 10),
      sourceQuality: source.includes('magicbricks') || source.includes('99acres') ? 10 : Math.floor(Math.random() * 6),
      responsiveness: Math.floor(Math.random() * 20),
      propertyMatch: Math.floor(Math.random() * 10)
    },
    source,
    sourceDetails: `${source} - ${city} ${locality}`,
    whatsappMessageCount: conversationCount,
    lastWhatsappAt: lastWhatsAppAt,
    lastAgentContactAt: new Date(lastWhatsAppAt.getTime() + Math.random() * 60 * 60 * 1000),
    followUpCount: Math.floor(conversationCount / 2),
    expectedValue: budget.min + (budget.max - budget.min) / 2,
    commissionPotential: (budget.min + budget.max) / 2 * 0.015,
    activityLog: [
      { action: 'lead_created', timestamp: createdAt, by: 'system', details: 'Auto-generated demo lead' },
      { action: 'ai_auto_reply_sent', timestamp: new Date(createdAt.getTime() + 1000), by: 'AI', details: 'Welcome message' }
    ],
    aiConversationHistory: conversationHistory,
    automationLevel: 'full',
    isHotLead: Math.random() > 0.7,
    createdAt,
    updatedAt: createdAt
  };
}

/**
 * Generate demo user (real estate agent)
 */
function generateDemoUser(index) {
  const city = cities[Math.floor(Math.random() * cities.length)];
  const agentNames = [
    'Rajesh Realty', 'Sharma Properties', 'Singh Brokers', 'Patel Associates',
    'Kumar Estates', 'Reddy Builders', 'Khanna & Sons', 'Menon Properties'
  ];
  
  return {
    name: agentNames[index % agentNames.length],
    email: `agent${index + 1}@demo.com`,
    phone: randomPhone(),
    password: '$2a$10$YourHashedPasswordHere', // placeholder
    businessProfile: {
      agencyName: agentNames[index % agentNames.length],
      businessType: ['individual_agent', 'brokerage', 'agency'][Math.floor(Math.random() * 3)],
      city,
      locality: localities[city][0],
      teamSize: Math.floor(Math.random() * 5) + 1,
      yearsInBusiness: Math.floor(Math.random() * 10) + 1,
      propertyTypesSpecialized: [propertyTypes[Math.floor(Math.random() * propertyTypes.length)]],
      averageDealValue: 25000000 + Math.random() * 25000000,
      commissionPercentage: 1.0 + Math.random() * 1.0
    },
    role: 'agent',
    stats: {
      totalLeads: Math.floor(Math.random() * 100) + 50,
      totalDealsClosed: Math.floor(Math.random() * 20) + 5,
      totalRevenueGenerated: Math.floor(Math.random() * 50000000) + 10000000,
      avgDealValue: 25000000 + Math.random() * 25000000,
      avgResponseTime: Math.floor(Math.random() * 60) + 10, // 10-70 seconds
      conversionRate: 3 + Math.random() * 4 // 3-7%
    },
    subscription: {
      plan: index < 3 ? 'starter' : (index < 8 ? 'pro' : 'enterprise'),
      monthlyRate: index < 3 ? 4999 : (index < 8 ? 9999 : 19999),
      leadQuota: index < 3 ? 200 : (index < 8 ? 500 : 999999),
      isActive: true
    },
    isActive: true,
    createdAt: new Date(Date.now() - Math.random() * 60 * 24 * 60 * 60 * 1000)
  };
}

/**
 * Generate 50 demo leads distributed across 10 demo agents
 */
function generateAllDemoData() {
  const leads = [];
  const users = [];

  // Create 10 demo agents
  for (let i = 0; i < 10; i++) {
    users.push(generateDemoUser(i));
  }

  // Create 50 leads, distributed among agents
  for (let i = 0; i < 50; i++) {
    const userId = i % 10; // round-robin assignment
    const lead = generateDemoLead(i, userId);
    leads.push(lead);
  }

  return { leads, users };
}

module.exports = {
  generateDemoLeads: (count = 50, userId) => {
    const leads = [];
    for (let i = 0; i < count; i++) {
      leads.push(generateDemoLead(i, userId || 'demo_user_1'));
    }
    return leads;
  },
  generateDemoUsers: (count = 10) => {
    const users = [];
    for (let i = 0; i < count; i++) {
      users.push(generateDemoUser(i));
    }
    return users;
  },
  generateAllDemoData,
  demoNames,
  cities,
  localities
};
