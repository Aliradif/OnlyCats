// OnlyCats Configuration
// This file contains configuration settings for the frontend

// API Configuration - automatically detects environment
export const API_CONFIG = {
    BASE_URL: window.location.hostname === 'localhost' 
        ? 'http://localhost:5000/api'
        : `${window.location.protocol}//${window.location.host}/api`, // Production - uses same domain
    
    TIMEOUT: 10000, // 10 seconds
    
    // Auth endpoints
    AUTH: {
        LOGIN: '/auth/login',
        REGISTER: '/auth/register',
        VERIFY: '/auth/verify'
    },
    
    // API endpoints
    ENDPOINTS: {
        PETS: '/pets',
        POSTS: '/posts',
        USERS: '/users',
        HEALTH: '/health'
    }
};

// App Configuration
export const APP_CONFIG = {
    NAME: 'OnlyCats',
    VERSION: '1.0.0',
    DESCRIPTION: 'The purrfect social network for cats and their humans',
    
    // Feature flags
    FEATURES: {
        REGISTRATION: true,
        FILE_UPLOAD: true,
        NOTIFICATIONS: true,
        OFFLINE_MODE: true
    },
    
    // File upload limits
    UPLOAD: {
        MAX_FILE_SIZE: 5 * 1024 * 1024, // 5MB
        ALLOWED_TYPES: ['image/jpeg', 'image/png', 'image/gif', 'video/mp4', 'video/webm'],
        MAX_FILES: 4
    },
    
    // UI Configuration
    UI: {
        THEME: 'default',
        ANIMATIONS: true,
        NOTIFICATIONS_DURATION: 3000
    }
};

// Environment-specific settings
export const ENV_CONFIG = {
    isDevelopment: window.location.hostname === 'localhost',
    isProduction: window.location.hostname !== 'localhost',
    
    // Debug settings
    DEBUG: window.location.hostname === 'localhost',
    LOG_LEVEL: window.location.hostname === 'localhost' ? 'debug' : 'error'
};

// Social Media Links
export const SOCIAL_LINKS = {
    INSTAGRAM: 'https://instagram.com/onlycats',
    TWITTER: 'https://twitter.com/onlycats',
    FACEBOOK: 'https://facebook.com/onlycats',
    TIKTOK: 'https://tiktok.com/@onlycats'
};

// Default export for main configuration
export default {
    API_CONFIG,
    APP_CONFIG,
    ENV_CONFIG,
    SOCIAL_LINKS
};