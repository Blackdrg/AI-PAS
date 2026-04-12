const axios = require('axios');

const BASE_URL = 'http://localhost:5000';
let authToken = '';

const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  reset: '\x1b[0m'
};

const log = {
  success: (msg) => console.log(`${colors.green}✓${colors.reset} ${msg}`),
  error: (msg) => console.log(`${colors.red}✗${colors.reset} ${msg}`),
  info: (msg) => console.log(`${colors.yellow}ℹ${colors.reset} ${msg}`)
};

async function testAPI() {
  console.log('\n========================================');
  console.log('API Feature Testing');
  console.log('========================================\n');

  try {
    // Test 1: Health Check
    log.info('Testing health check...');
    const health = await axios.get(`${BASE_URL}/health`);
    if (health.data.status === 'healthy') {
      log.success('Health check passed');
    }

    // Test 2: Root endpoint
    log.info('Testing root endpoint...');
    const root = await axios.get(`${BASE_URL}/`);
    if (root.data.status === 'running') {
      log.success('Root endpoint working');
    }

    // Test 3: Login
    log.info('Testing login...');
    try {
      const login = await axios.post(`${BASE_URL}/api/auth/login`, {
        email: 'admin@example.com',
        password: 'admin123'
      });
      authToken = login.data.token;
      log.success('Login successful');
    } catch (err) {
      log.error('Login failed - Make sure admin user exists');
    }

    if (authToken) {
      const headers = { Authorization: `Bearer ${authToken}` };

      // Test 4: Get current user
      log.info('Testing get current user...');
      try {
        const me = await axios.get(`${BASE_URL}/api/auth/me`, { headers });
        log.success(`Current user: ${me.data.name}`);
      } catch (err) {
        log.error('Get current user failed');
      }

      // Test 5: Dashboard stats
      log.info('Testing dashboard stats...');
      try {
        const stats = await axios.get(`${BASE_URL}/api/dashboard/stats`, { headers });
        log.success(`Dashboard stats retrieved: ${stats.data.totalLeads} leads`);
      } catch (err) {
        log.error('Dashboard stats failed');
      }

      // Test 6: Get leads
      log.info('Testing get leads...');
      try {
        const leads = await axios.get(`${BASE_URL}/api/leads`, { headers });
        log.success(`Retrieved ${leads.data.length} leads`);
      } catch (err) {
        log.error('Get leads failed');
      }

      // Test 7: Get conversations
      log.info('Testing get conversations...');
      try {
        const convos = await axios.get(`${BASE_URL}/api/conversations`, { headers });
        log.success(`Retrieved ${convos.data.length} conversations`);
      } catch (err) {
        log.error('Get conversations failed');
      }

      // Test 8: Get notifications
      log.info('Testing get notifications...');
      try {
        const notifs = await axios.get(`${BASE_URL}/api/notifications`, { headers });
        log.success(`Retrieved ${notifs.data.length} notifications`);
      } catch (err) {
        log.error('Get notifications failed');
      }

      // Test 9: Get plans
      log.info('Testing get plans...');
      try {
        const plans = await axios.get(`${BASE_URL}/api/plans`);
        log.success(`Retrieved ${plans.data.length} plans`);
      } catch (err) {
        log.error('Get plans failed');
      }

      // Test 10: AI Insights
      log.info('Testing AI insights...');
      try {
        const insights = await axios.get(`${BASE_URL}/api/insights`, { headers });
        log.success(`Retrieved ${insights.data.length} AI insights`);
      } catch (err) {
        log.error('AI insights failed (OpenAI key may not be configured)');
      }

      // Test 11: Activity feed
      log.info('Testing activity feed...');
      try {
        const activity = await axios.get(`${BASE_URL}/api/dashboard/activity`, { headers });
        log.success(`Retrieved ${activity.data.length} activities`);
      } catch (err) {
        log.error('Activity feed failed');
      }

      // Test 12: Metrics endpoint
      log.info('Testing metrics endpoint...');
      try {
        const metrics = await axios.get(`${BASE_URL}/metrics`);
        log.success('Metrics endpoint working');
      } catch (err) {
        log.error('Metrics endpoint failed');
      }
    }

    console.log('\n========================================');
    console.log('API Testing Complete!');
    console.log('========================================\n');

  } catch (error) {
    log.error(`Test failed: ${error.message}`);
    console.log('\nMake sure the backend server is running on port 5000');
  }
}

testAPI();
