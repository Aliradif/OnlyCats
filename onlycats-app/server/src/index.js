require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const compression = require('compression');
const cookieParser = require('cookie-parser');

// Import custom middleware
const { helmetConfig, rateLimits, sanitizeInput, getCorsOptions } = require('./middleware/security');
const { requestLogger, errorLogger, log } = require('./middleware/logger');

// Import routes
const authRoutes = require('./routes/auth');
const verifyRoutes = require('./routes/verify');
const userRoutes = require('./routes/users');
const postRoutes = require('./routes/posts');
const petRoutes = require('./routes/pets');
const followRoutes = require('./routes/follow');
const messageRoutes = require('./routes/messages');

// Initialize express
const app = express();

// Create uploads directory if it doesn't exist
const path = require('path');
const fs = require('fs').promises;
const uploadsDir = path.join(__dirname, '../uploads');
fs.mkdir(uploadsDir, { recursive: true }).catch(console.error);

// Trust proxy for accurate IP addresses
app.set('trust proxy', 1);

// Security and performance middleware
app.use(compression());
app.use(cookieParser());
app.use(helmetConfig);
app.use(cors(getCorsOptions()));
app.use(rateLimits.general);
app.use(requestLogger);

// Body parsing middleware with size limits
app.use(express.json({ 
    limit: '10mb',
    verify: (req, res, buf) => {
        req.rawBody = buf;
    }
}));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Input sanitization
app.use(sanitizeInput);

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Routes with specific rate limiting
app.use('/api/auth', rateLimits.auth, authRoutes);
app.use('/api/auth', rateLimits.api, verifyRoutes);
app.use('/api/users', rateLimits.api, userRoutes);
app.use('/api/posts', rateLimits.api, postRoutes);
app.use('/api/pets', rateLimits.api, petRoutes);
app.use('/api/follow', rateLimits.api, followRoutes);
app.use('/api/messages', rateLimits.api, messageRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 404 handler
app.use('*', (req, res) => {
    res.status(404).json({ 
        message: 'Route not found',
        path: req.originalUrl 
    });
});

// Error handling middleware
app.use(errorLogger);

// Graceful shutdown handling
process.on('SIGTERM', async () => {
    log('info', 'SIGTERM received, shutting down gracefully');
    await mongoose.connection.close();
    process.exit(0);
});

process.on('SIGINT', async () => {
    log('info', 'SIGINT received, shutting down gracefully');
    await mongoose.connection.close();
    process.exit(0);
});

// Connect to MongoDB with retry logic
const connectWithRetry = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI, {
            maxPoolSize: 10,
            serverSelectionTimeoutMS: 5000,
            socketTimeoutMS: 45000,
        });
        log('info', 'Connected to MongoDB successfully');
    } catch (err) {
        log('error', 'MongoDB connection failed, retrying in 5 seconds...', { error: err.message });
        setTimeout(connectWithRetry, 5000);
    }
};

connectWithRetry();

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
