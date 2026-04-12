const http = require('http');
const app = require('../server');

const server = app.listen(0, async () => {
  const port = server.address().port;
  const options = {
    hostname: '127.0.0.1',
    port,
    path: '/test',
    method: 'GET',
    timeout: 5000,
  };

  const req = http.request(options, (res) => {
    let data = '';
    res.on('data', (chunk) => (data += chunk));
    res.on('end', () => {
      try {
        const body = JSON.parse(data);
        if (res.statusCode === 200 && body.message) {
          console.log('OK: /test responded with message');
          server.close(() => process.exit(0));
        } else {
          console.error('FAIL: Unexpected response', res.statusCode, body);
          server.close(() => process.exit(2));
        }
      } catch (e) {
        console.error('FAIL: Invalid JSON or error', e);
        server.close(() => process.exit(2));
      }
    });
  });

  req.on('error', (err) => {
    console.error('FAIL: Request error', err);
    server.close(() => process.exit(2));
  });

  req.end();
});
