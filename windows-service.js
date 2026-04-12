const { Service } = require('node-windows');

// Create a new service object
const svc = new Service({
  name: 'AI Automation Backend',
  description: 'AI-Powered Automation Solutions Backend Service',
  script: require('path').join(__dirname, 'backend', 'server.js'),
  nodeOptions: [
    '--harmony',
    '--max_old_space_size=4096'
  ],
  env: {
    name: "NODE_ENV",
    value: "production"
  }
});

// Listen for the "install" event, which indicates the process is available as a service.
svc.on('install', function(){
  console.log('✅ AI Automation Backend installed as Windows Service');
  svc.start();
});

svc.on('start', function(){
  console.log('🚀 AI Automation Backend service started');
});

svc.on('stop', function(){
  console.log('⏹️ AI Automation Backend service stopped');
});

svc.on('uninstall', function(){
  console.log('❌ AI Automation Backend service uninstalled');
});

// Install the script as a service.
if (process.argv[2] === 'install') {
  svc.install();
} else if (process.argv[2] === 'uninstall') {
  svc.uninstall();
} else {
  console.log('Usage: node windows-service.js [install|uninstall]');
}