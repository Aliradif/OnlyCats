const fs = require('fs');
const path = require('path');
const morgan = require('morgan');

// Create logs directory if it doesn't exist
const logsDir = path.join(__dirname, '../../logs');
if (!fs.existsSync(logsDir)) {
    fs.mkdirSync(logsDir, { recursive: true });
}

// Custom log format
const logFormat = ':remote-addr - :remote-user [:date[clf]] ":method :url HTTP/:http-version" :status :res[content-length] ":referrer" ":user-agent" :response-time ms';

// Create write streams for different log levels
const accessLogStream = fs.createWriteStream(
    path.join(logsDir, 'access.log'),
    { flags: 'a' }
);

const errorLogStream = fs.createWriteStream(
    path.join(logsDir, 'error.log'),
    { flags: 'a' }
);

// Enhanced logging function
const log = (level, message, metadata = {}) => {
    const timestamp = new Date().toISOString();
    const logEntry = {
        timestamp,
        level,
        message,
        ...metadata
    };

    // Console output for development
    if (process.env.NODE_ENV === 'development') {
        console.log(`[${timestamp}] ${level.toUpperCase()}: ${message}`, metadata);
    }

    // Write to appropriate log file
    const logString = JSON.stringify(logEntry) + '\n';
    
    if (level === 'error') {
        errorLogStream.write(logString);
    } else {
        accessLogStream.write(logString);
    }
};

// Request logging middleware
const requestLogger = morgan(logFormat, {
    stream: accessLogStream,
    skip: (req, res) => {
        // Skip logging for health checks and static files in production
        return process.env.NODE_ENV === 'production' && 
               (req.url === '/api/health' || req.url.startsWith('/uploads/'));
    }
});

// Error logging middleware
const errorLogger = (err, req, res, next) => {
    const errorInfo = {
        error: err.message,
        stack: err.stack,
        url: req.url,
        method: req.method,
        ip: req.ip,
        userAgent: req.get('User-Agent'),
        userId: req.user?.id
    };

    log('error', `${err.message}`, errorInfo);
    
    // Don't expose internal errors in production
    if (process.env.NODE_ENV === 'production') {
        res.status(500).json({ 
            message: 'Internal server error',
            timestamp: new Date().toISOString()
        });
    } else {
        next(err);
    }
};

// Audit logging for important actions
const auditLog = (action, userId, details = {}) => {
    log('audit', action, {
        userId,
        action,
        ...details
    });
};

module.exports = {
    log,
    requestLogger,
    errorLogger,
    auditLog
};