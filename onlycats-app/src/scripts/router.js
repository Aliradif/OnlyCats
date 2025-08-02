import { showFeed } from '../pages/feed.js';
import { showProfile } from '../pages/profile.js';
import { showPetProfile } from '../pages/pet-profile.js';

const routes = {
    '/': showFeed,
    '/profile': showProfile,
    '/pet/:id': showPetProfile
};

export function setupRouter() {
    // Handle navigation
    window.addEventListener('popstate', handleRoute);
    document.addEventListener('click', handleLinkClick);
    
    // Initial route
    handleRoute();
}

function handleLinkClick(e) {
    if (e.target.matches('a[href^="/"]')) {
        e.preventDefault();
        const url = e.target.getAttribute('href');
        history.pushState(null, null, url);
        handleRoute();
    }
}

async function handleRoute() {
    const path = window.location.pathname;
    
    // Find matching route
    let matchedRoute = null;
    let params = {};
    
    for (const [route, handler] of Object.entries(routes)) {
        const pattern = new RegExp('^' + route.replace(/:[^\s/]+/g, '([\\w-]+)') + '$');
        const match = path.match(pattern);
        
        if (match) {
            matchedRoute = handler;
            // Extract params
            const paramNames = route.match(/:[^\s/]+/g) || [];
            paramNames.forEach((param, index) => {
                params[param.slice(1)] = match[index + 1];
            });
            break;
        }
    }
    
    if (matchedRoute) {
        try {
            // Clear main content
            const main = document.getElementById('mainContent');
            main.innerHTML = '<div class="loading">Loading...</div>';
            
            // Call route handler
            await matchedRoute(params);
        } catch (error) {
            console.error('Route handling error:', error);
            document.getElementById('mainContent').innerHTML = `
                <div class="error">
                    <h2>Oops! Something went wrong</h2>
                    <p>${error.message}</p>
                </div>
            `;
        }
    } else {
        // 404 page
        document.getElementById('mainContent').innerHTML = `
            <div class="not-found">
                <h2>404 - Page Not Found</h2>
                <p>The page you're looking for doesn't exist.</p>
                <a href="/" class="btn btn-primary">Go Home</a>
            </div>
        `;
    }
}
