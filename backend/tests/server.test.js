const request = require('supertest');
const app = require('../server');

describe('Basic server routes', function() {
  it('GET /test should return running message', function(done) {
    request(app)
      .get('/test')
      .expect(200)
      .expect(function(res) {
        if (!res.body.message) throw new Error('Missing message');
      })
      .end(done);
  });
});
