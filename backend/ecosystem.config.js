module.exports = {
  apps: [{
    name: 'ai-automation-backend',
    script: './server.js',
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    restart_delay: 4000,
    max_restarts: 10,
    min_uptime: '10s',
    kill_timeout: 5000,
    env: {
      NODE_ENV: 'production',
      PORT: 5000
    },
    env_development: {
      NODE_ENV: 'development',
      PORT: 5000
    },
    log_file: './combined.log',
    out_file: './server.log',
    error_file: './error.log',
    pid_file: './server.pid'
  }]
};
