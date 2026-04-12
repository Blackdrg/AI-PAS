const winston = require('winston');
const path = require('path');

// Define log levels
const logLevels = {
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  debug: 4,
};

// Define custom colors
const logColors = {
  error: 'red',
  warn: 'yellow',
  info: 'green',
  http: 'magenta',
  debug: 'blue',
};

// Add colors to winston
winston.addColors(logColors);

// Create format for development
const devFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.colorize({ all: true }),
  winston.format.printf(({ timestamp, level, message, ...metadata }) => {
    let msg = `${timestamp} [${level}]: ${message}`;
    if (Object.keys(metadata).length > 0) {
      msg += ` ${JSON.stringify(metadata)}`;
    }
    return msg;
  })
);

// Create format for production (JSON)
const prodFormat = winston.format.combine(
  winston.format.timestamp(),
  winston.format.errors({ stack: true }),
  winston.format.json(),
  winston.format.printf(({ timestamp, level, message, ...metadata }) => {
    const log = {
      timestamp,
      level,
      message,
      service: process.env.SERVICE_NAME || 'ai-automation-backend',
      environment: process.env.NODE_ENV || 'development',
      ...metadata,
    };
    return JSON.stringify(log);
  })
);

// Create console transport
const consoleTransport = new winston.transports.Console({
  handleExceptions: true,
});

// Create file transport for errors
const errorFileTransport = new winston.transports.File({
  filename: path.join(process.env.LOG_DIR || 'logs', 'error.log'),
  level: 'error',
  maxsize: 5242880, // 5MB
  maxFiles: 5,
});

// Create file transport for combined logs
const combinedFileTransport = new winston.transports.File({
  filename: path.join(process.env.LOG_DIR || 'logs', 'combined.log'),
  maxsize: 5242880, // 5MB
  maxFiles: 5,
});

// Create logger instance
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  levels: logLevels,
  format: process.env.NODE_ENV === 'production' ? prodFormat : devFormat,
  transports: [
    consoleTransport,
    errorFileTransport,
    combinedFileTransport,
  ],
  exitOnError: false,
});

// Create child logger with context
const createChildLogger = (service, metadata = {}) => {
  return logger.child({
    service,
    ...metadata,
  });
};

// HTTP request logger
const httpLogger = winston.createLogger({
  level: 'http',
  levels: logLevels,
  format: prodFormat,
  transports: [
    new winston.transports.File({
      filename: path.join(process.env.LOG_DIR || 'logs', 'http.log'),
      maxsize: 5242880,
      maxFiles: 5,
    }),
  ],
});

// Audit logger for security events
const auditLogger = winston.createLogger({
  level: 'info',
  levels: logLevels,
  format: prodFormat,
  transports: [
    new winston.transports.File({
      filename: path.join(process.env.LOG_DIR || 'logs', 'audit.log'),
      maxsize: 10485760, // 10MB
      maxFiles: 10,
    }),
  ],
});

// Log audit event
const logAuditEvent = (eventType, userId, details) => {
  auditLogger.info('Audit Event', {
    eventType,
    userId,
    details,
    timestamp: new Date().toISOString(),
    ip: details.ip,
    userAgent: details.userAgent,
  });
};

// Log API request
const logAPIRequest = (req, res, duration) => {
  const statusCode = res.statusCode;
  const level = statusCode >= 400 ? 'warn' : 'info';
  
  httpLogger.log(level, 'API Request', {
    method: req.method,
    url: req.originalUrl,
    statusCode,
    duration: `${duration}ms`,
    ip: req.ip,
    userAgent: req.get('user-agent'),
    correlationId: req.headers['x-correlation-id'],
  });
};

// Log error with context
const logError = (error, context = {}) => {
  logger.error(error.message, {
    stack: error.stack,
    ...context,
  });
};

module.exports = {
  logger,
  createChildLogger,
  httpLogger,
  auditLogger,
  logAuditEvent,
  logAPIRequest,
  logError,
};
