const request = require('supertest');
const app = require('../server');
const mongoose = require('mongoose');

describe('API Integration Tests', () => {
  let authToken;
  let userId;
  let leadId;
  let conversationId;

  beforeAll(async () => {
    await mongoose.connect(process.env.MONGO_URI);
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  describe('Authentication', () => {
    it('should register a new user', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Test User',
          email: `test${Date.now()}@example.com`,
          password: 'password123'
        });
      expect(res.statusCode).toBe(201);
      expect(res.body).toHaveProperty('token');
    });

    it('should login user', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'admin@example.com',
          password: 'admin123'
        });
      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('token');
      authToken = res.body.token;
    });

    it('should get current user', async () => {
      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${authToken}`);
      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('email');
      userId = res.body._id;
    });
  });

  describe('Leads', () => {
    it('should create a lead', async () => {
      const res = await request(app)
        .post('/api/leads')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Test Lead',
          email: 'lead@test.com',
          phone: '+1-555-0123',
          company: 'Test Corp',
          value: 5000
        });
      expect(res.statusCode).toBe(201);
      expect(res.body).toHaveProperty('_id');
      leadId = res.body._id;
    });

    it('should get all leads', async () => {
      const res = await request(app)
        .get('/api/leads')
        .set('Authorization', `Bearer ${authToken}`);
      expect(res.statusCode).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });

    it('should update a lead', async () => {
      const res = await request(app)
        .put(`/api/leads/${leadId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ status: 'contacted' });
      expect(res.statusCode).toBe(200);
      expect(res.body.status).toBe('contacted');
    });
  });

  describe('Conversations', () => {
    it('should create a conversation', async () => {
      const res = await request(app)
        .post('/api/conversations')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          platform: 'web',
          messages: [{ sender: 'user', content: 'Hello' }]
        });
      expect(res.statusCode).toBe(201);
      conversationId = res.body._id;
    });

    it('should get all conversations', async () => {
      const res = await request(app)
        .get('/api/conversations')
        .set('Authorization', `Bearer ${authToken}`);
      expect(res.statusCode).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });
  });

  describe('Dashboard', () => {
    it('should get dashboard stats', async () => {
      const res = await request(app)
        .get('/api/dashboard/stats')
        .set('Authorization', `Bearer ${authToken}`);
      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('totalLeads');
    });
  });

  describe('Analytics', () => {
    it('should get analytics overview', async () => {
      const res = await request(app)
        .get('/api/analytics/overview')
        .set('Authorization', `Bearer ${authToken}`);
      expect(res.statusCode).toBe(200);
    });

    it('should get conversion rate', async () => {
      const res = await request(app)
        .get('/api/analytics/conversion')
        .set('Authorization', `Bearer ${authToken}`);
      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('rate');
    });
  });

  describe('Search', () => {
    it('should search leads', async () => {
      const res = await request(app)
        .get('/api/search?q=Test&type=leads')
        .set('Authorization', `Bearer ${authToken}`);
      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('leads');
    });
  });

  describe('Export', () => {
    it('should export leads as JSON', async () => {
      const res = await request(app)
        .get('/api/export/leads/json')
        .set('Authorization', `Bearer ${authToken}`);
      expect(res.statusCode).toBe(200);
    });
  });
});
