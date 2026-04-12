const http = require('http');

const messages = [
  'New Lead: "Interest in AI Chatbot"',
  'Automation Workflow "Email Sequence" Completed',
  'New User Registered: John Doe',
  'System Alert: High Traffic Detected',
  'Payment Received: $49.99'
];

const randomMessage = messages[Math.floor(Math.random() * messages.length)];

const data = JSON.stringify({
  message: `${randomMessage} - ${new Date().toLocaleTimeString()}`
});

const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/test-event',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': data.length
  }
};

console.log(`Simulating event: ${data}`);

const req = http.request(options, (res) => {
  res.on('data', (d) => {
    process.stdout.write('\nServer Response: ' + d + '\n');
  });
});

req.on('error', (error) => {
  console.error('Error:', error);
});

req.write(data);
req.end();