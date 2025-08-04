#!/bin/bash

# OnlyCats Azure Frontend Deployment Script
# This script deploys the OnlyCats frontend to Azure Static Web Apps

set -e  # Exit on any error

echo "🐱 OnlyCats Azure Frontend Deployment 🐱"
echo "========================================"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

print_status() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

# Configuration
RESOURCE_GROUP="onlycats-rg"
FRONTEND_APP_NAME="onlycats-frontend"

# Check if Azure CLI is installed
if ! command -v az &> /dev/null; then
    print_error "Azure CLI is not installed. Please install it first."
    exit 1
fi

# Check if user is logged in
if ! az account show &> /dev/null; then
    print_error "Please login to Azure first: az login"
    exit 1
fi

print_status "Azure CLI verified and user authenticated"

# Check if API deployment info exists
if [ ! -f "azure-api-deployment-info.txt" ]; then
    print_error "API deployment info not found. Please run azure-deploy-api.sh first."
    exit 1
fi

# Get API URL from deployment info
API_URL=$(grep "API URL:" azure-api-deployment-info.txt | cut -d' ' -f3)

if [ -z "$API_URL" ]; then
    print_error "Could not find API URL. Please check azure-api-deployment-info.txt"
    exit 1
fi

echo "🔧 Frontend Configuration:"
echo "   API URL: ${API_URL}"
echo "   Frontend App: ${FRONTEND_APP_NAME}"
echo ""

read -p "Continue with frontend deployment? (y/N): " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "Frontend deployment cancelled."
    exit 1
fi

echo ""
echo "🚀 Starting frontend deployment..."

# Step 1: Install Static Web Apps CLI
echo ""
echo "📦 Installing Azure Static Web Apps CLI..."
if ! command -v swa &> /dev/null; then
    npm install -g @azure/static-web-apps-cli
    print_status "Installed Static Web Apps CLI"
else
    print_status "Static Web Apps CLI already installed"
fi

# Step 2: Prepare frontend files
echo ""
echo "📁 Preparing frontend files..."

# Create deployment directory
DEPLOY_DIR="azure-frontend-deploy"
rm -rf ${DEPLOY_DIR}
mkdir -p ${DEPLOY_DIR}

# Copy frontend files
cp -r src/* ${DEPLOY_DIR}/

# Update config.js with Azure API URL
cat > ${DEPLOY_DIR}/config.js << EOF
// OnlyCats Azure Production Configuration
export const API_CONFIG = {
    BASE_URL: '${API_URL}/api',
    TIMEOUT: 10000,
    RETRY_ATTEMPTS: 3
};

export const APP_CONFIG = {
    NAME: 'OnlyCats',
    VERSION: '1.0.0',
    DESCRIPTION: 'Social media platform for cat lovers',
    
    FEATURES: {
        POSTS: true,
        PROFILES: true,
        MEDIA_UPLOAD: true,
        NOTIFICATIONS: true,
        OFFLINE_MODE: true
    },
    
    UPLOAD: {
        MAX_FILE_SIZE: 5 * 1024 * 1024, // 5MB
        ALLOWED_TYPES: ['image/jpeg', 'image/png', 'image/gif', 'video/mp4', 'video/webm'],
        MAX_FILES: 4
    },
    
    UI: {
        THEME: 'default',
        ANIMATIONS: true,
        NOTIFICATIONS_DURATION: 2000
    }
};

export const ENV_CONFIG = {
    isDevelopment: false,
    isProduction: true,
    DEBUG: false,
    LOG_LEVEL: 'error'
};

export const SOCIAL_LINKS = {
    INSTAGRAM: 'https://instagram.com/onlycats',
    TWITTER: 'https://twitter.com/onlycats',
    FACEBOOK: 'https://facebook.com/onlycats',
    TIKTOK: 'https://tiktok.com/@onlycats'
};

export default {
    API_CONFIG,
    APP_CONFIG,
    ENV_CONFIG,
    SOCIAL_LINKS
};
EOF

# Create staticwebapp.config.json for Azure Static Web Apps
cat > ${DEPLOY_DIR}/staticwebapp.config.json << EOF
{
  "routes": [
    {
      "route": "/api/*",
      "allowedRoles": ["anonymous"]
    },
    {
      "route": "/*",
      "serve": "/index.html",
      "statusCode": 200
    }
  ],
  "responseOverrides": {
    "404": {
      "redirect": "/index.html",
      "statusCode": 200
    }
  },
  "mimeTypes": {
    ".json": "application/json",
    ".js": "application/javascript",
    ".css": "text/css",
    ".html": "text/html",
    ".svg": "image/svg+xml",
    ".ico": "image/x-icon",
    ".woff": "font/woff",
    ".woff2": "font/woff2"
  },
  "defaultHeaders": {
    "content-security-policy": "default-src 'self' 'unsafe-inline' 'unsafe-eval' data: https: blob:; img-src 'self' data: https: blob:; media-src 'self' blob: https:; connect-src 'self' https: wss:;",
    "x-content-type-options": "nosniff",
    "x-frame-options": "DENY",
    "referrer-policy": "strict-origin-when-cross-origin"
  },
  "globalHeaders": {
    "cache-control": "public, max-age=31536000, immutable"
  }
}
EOF

# Update service worker with Azure cache configuration
cat > ${DEPLOY_DIR}/service-worker.js << 'EOF'
const CACHE_NAME = 'onlycats-v1.0.0';
const STATIC_CACHE = 'onlycats-static-v1';
const API_CACHE = 'onlycats-api-v1';

// Files to cache immediately
const STATIC_FILES = [
    '/',
    '/index.html',
    '/styles/main.css',
    '/styles/auth.css',
    '/styles/feed.css',
    '/scripts/main.js',
    '/scripts/app.js',
    '/scripts/auth/AuthManager.js',
    '/scripts/auth/login.js',
    '/scripts/auth/register.js',
    '/scripts/api.js',
    '/scripts/feed.js',
    '/scripts/router.js',
    '/scripts/navigation.js',
    '/scripts/fake-posts.js',
    '/config.js',
    '/site.webmanifest'
];

// Install event - cache static files
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(STATIC_CACHE)
            .then((cache) => {
                console.log('[SW] Caching static files');
                return cache.addAll(STATIC_FILES);
            })
            .then(() => self.skipWaiting())
    );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    if (cacheName !== STATIC_CACHE && cacheName !== API_CACHE) {
                        console.log('[SW] Deleting old cache:', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        }).then(() => {
            console.log('[SW] Service worker activated');
            return self.clients.claim();
        })
    );
});

// Fetch event - serve from cache, fallback to network
self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);

    // Handle API requests
    if (url.pathname.startsWith('/api/')) {
        event.respondWith(
            fetch(request)
                .then((response) => {
                    // Cache successful GET requests
                    if (request.method === 'GET' && response.ok) {
                        const responseClone = response.clone();
                        caches.open(API_CACHE).then((cache) => {
                            cache.put(request, responseClone);
                        });
                    }
                    return response;
                })
                .catch(() => {
                    // Fallback to cache for GET requests
                    if (request.method === 'GET') {
                        return caches.match(request);
                    }
                    // Return offline response for other methods
                    return new Response('Offline', { status: 503 });
                })
        );
        return;
    }

    // Handle static files
    event.respondWith(
        caches.match(request)
            .then((response) => {
                if (response) {
                    return response;
                }
                
                return fetch(request)
                    .then((response) => {
                        // Cache successful responses
                        if (response.ok) {
                            const responseClone = response.clone();
                            caches.open(STATIC_CACHE).then((cache) => {
                                cache.put(request, responseClone);
                            });
                        }
                        return response;
                    });
            })
            .catch(() => {
                // Fallback to index.html for navigation requests
                if (request.mode === 'navigate') {
                    return caches.match('/index.html');
                }
                return new Response('Offline', { status: 503 });
            })
    );
});

// Background sync for offline posts
self.addEventListener('sync', (event) => {
    if (event.tag === 'background-sync') {
        event.waitUntil(doBackgroundSync());
    }
});

async function doBackgroundSync() {
    console.log('[SW] Background sync triggered');
    // Handle offline posts when back online
}

// Push notifications
self.addEventListener('push', (event) => {
    if (!event.data) return;

    const data = event.data.json();
    const options = {
        body: data.body,
        icon: '/icon-192x192.png',
        badge: '/icon-72x72.png',
        data: data.data,
        actions: [
            { action: 'view', title: 'View' },
            { action: 'dismiss', title: 'Dismiss' }
        ]
    };

    event.waitUntil(
        self.registration.showNotification(data.title, options)
    );
});

// Notification click
self.addEventListener('notificationclick', (event) => {
    event.notification.close();

    if (event.action === 'view') {
        event.waitUntil(
            clients.openWindow(event.notification.data.url || '/')
        );
    }
});
EOF

print_status "Prepared frontend files with Azure configuration"

# Step 3: Create Static Web App
echo ""
echo "🌐 Creating Azure Static Web App..."

cd ${DEPLOY_DIR}

# Check if Static Web App already exists
if az staticwebapp show --name ${FRONTEND_APP_NAME} --resource-group ${RESOURCE_GROUP} > /dev/null 2>&1; then
    print_warning "Static Web App already exists, updating deployment"
else
    # Create new Static Web App
    az staticwebapp create \
        --name ${FRONTEND_APP_NAME} \
        --resource-group ${RESOURCE_GROUP} \
        --location "eastus2" \
        --app-location "/" \
        --output-location "" > /dev/null
    
    print_status "Created Azure Static Web App: ${FRONTEND_APP_NAME}"
fi

# Step 4: Deploy files
echo ""
echo "📤 Deploying frontend files..."

# Get deployment token
DEPLOYMENT_TOKEN=$(az staticwebapp secrets list \
    --name ${FRONTEND_APP_NAME} \
    --resource-group ${RESOURCE_GROUP} \
    --query properties.apiKey -o tsv)

if [ -z "$DEPLOYMENT_TOKEN" ]; then
    print_error "Failed to get deployment token"
    exit 1
fi

# Deploy using SWA CLI
if swa deploy --deployment-token ${DEPLOYMENT_TOKEN} --app-location . --verbose; then
    print_status "Frontend deployed successfully"
else
    print_error "Frontend deployment failed"
    exit 1
fi

cd ..

# Step 5: Get the Static Web App URL
echo ""
echo "🔗 Getting deployment URL..."

FRONTEND_URL="https://${FRONTEND_APP_NAME}.azurestaticapps.net"

# Wait for deployment to be ready
echo "⏳ Waiting for frontend to be available..."
sleep 30

# Test the deployment
if curl -s -f "${FRONTEND_URL}" > /dev/null; then
    print_status "Frontend is responding successfully"
else
    print_warning "Frontend may still be deploying. Check the Azure portal for status."
fi

# Step 6: Update API CORS settings
echo ""
echo "🔗 Updating API CORS settings..."

az webapp config appsettings set \
    --name onlycats-api \
    --resource-group ${RESOURCE_GROUP} \
    --settings CORS_ORIGIN="${FRONTEND_URL}" > /dev/null

print_status "Updated API CORS settings"

# Clean up
rm -rf ${DEPLOY_DIR}

echo ""
echo "🎉 OnlyCats Frontend Deployment Complete!"
echo "========================================"
echo ""
echo "📋 Deployment Summary:"
echo "   ✅ Frontend App: ${FRONTEND_APP_NAME}"
echo "   ✅ API Integration: Configured"
echo "   ✅ CORS Settings: Updated"
echo ""
echo "🌐 Your OnlyCats app is live at:"
echo "   ${FRONTEND_URL}"
echo ""
echo "🔗 Connected services:"
echo "   Backend API: ${API_URL}"
echo "   Frontend: ${FRONTEND_URL}"
echo ""
echo "📱 Progressive Web App:"
echo "   Your app can be installed on mobile devices!"
echo "   Visit the URL on mobile and tap 'Add to Home Screen'"
echo ""
echo "🧪 Test your deployment:"
echo "   1. Visit: ${FRONTEND_URL}"
echo "   2. Try user registration/login"
echo "   3. Test file uploads"
echo "   4. Check mobile responsiveness"
echo ""
echo "📊 Monitor your app:"
echo "   Frontend: https://portal.azure.com/#resource/subscriptions/$(az account show --query id -o tsv)/resourceGroups/${RESOURCE_GROUP}/providers/Microsoft.Web/staticSites/${FRONTEND_APP_NAME}"
echo "   Backend: https://portal.azure.com/#resource/subscriptions/$(az account show --query id -o tsv)/resourceGroups/${RESOURCE_GROUP}/providers/Microsoft.Web/sites/onlycats-api"
echo ""

# Save deployment info
cat > azure-frontend-deployment-info.txt << EOF
OnlyCats Azure Frontend Deployment Information
==============================================

Frontend App Name: ${FRONTEND_APP_NAME}
Resource Group: ${RESOURCE_GROUP}
Frontend URL: ${FRONTEND_URL}
API URL: ${API_URL}

Configuration:
- Azure Static Web Apps
- Custom domain ready
- PWA enabled
- Service worker configured
- Azure Blob Storage integration

Deployment Date: $(date)

Commands:
- Update deployment: swa deploy --deployment-token [token] --app-location .
- View logs: az staticwebapp show --name ${FRONTEND_APP_NAME} --resource-group ${RESOURCE_GROUP}
- Configure custom domain: az staticwebapp hostname set --name ${FRONTEND_APP_NAME} --hostname yourdomain.com
EOF

print_status "Frontend deployment information saved to: azure-frontend-deployment-info.txt"
print_status "🎊 OnlyCats is now fully deployed on Azure!"
