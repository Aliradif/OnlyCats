// Google Authentication Setup
// This script handles Google OAuth integration

// Google Auth configuration
const GOOGLE_CLIENT_ID = 'your-google-client-id.apps.googleusercontent.com'; // Replace with actual client ID

let googleAuth = null;

// Initialize Google Auth
function initGoogleAuth() {
    if (typeof gapi !== 'undefined') {
        gapi.load('auth2', () => {
            googleAuth = gapi.auth2.init({
                client_id: GOOGLE_CLIENT_ID,
                scope: 'email profile'
            });
            
            console.log('Google Auth initialized');
            
            // Attach sign-in handlers
            attachGoogleSignInHandlers();
        });
    } else {
        console.warn('Google API not loaded. Make sure to include the Google API script.');
    }
}

// Attach Google sign-in handlers to buttons
function attachGoogleSignInHandlers() {
    const joinPrideBtn = document.getElementById('joinPrideBtn');
    const loginBtn = document.getElementById('loginBtn');
    
    if (joinPrideBtn) {
        joinPrideBtn.addEventListener('click', handleGoogleSignUp);
    }
    
    if (loginBtn) {
        loginBtn.addEventListener('click', handleGoogleSignIn);
    }
}

// Handle Google Sign Up
async function handleGoogleSignUp() {
    try {
        if (!googleAuth) {
            showNotification('Google Auth not initialized. Please try again.', 'error');
            return;
        }
        
        const authInstance = await googleAuth.signIn();
        const profile = authInstance.getBasicProfile();
        const idToken = authInstance.getAuthResponse().id_token;
        
        const userData = {
            googleId: profile.getId(),
            email: profile.getEmail(),
            name: profile.getName(),
            firstName: profile.getGivenName(),
            lastName: profile.getFamilyName(),
            imageUrl: profile.getImageUrl(),
            idToken: idToken
        };
        
        // Send to server for registration
        await registerWithGoogle(userData);
        
    } catch (error) {
        console.error('Google Sign Up error:', error);
        showNotification('Sign up failed. Please try again.', 'error');
    }
}

// Handle Google Sign In
async function handleGoogleSignIn() {
    try {
        if (!googleAuth) {
            showNotification('Google Auth not initialized. Please try again.', 'error');
            return;
        }
        
        const authInstance = await googleAuth.signIn();
        const profile = authInstance.getBasicProfile();
        const idToken = authInstance.getAuthResponse().id_token;
        
        const userData = {
            googleId: profile.getId(),
            email: profile.getEmail(),
            idToken: idToken
        };
        
        // Send to server for authentication
        await loginWithGoogle(userData);
        
    } catch (error) {
        console.error('Google Sign In error:', error);
        showNotification('Sign in failed. Please try again.', 'error');
    }
}

// Register new user with Google
async function registerWithGoogle(userData) {
    try {
        const response = await fetch('/api/auth/google/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(userData)
        });
        
        const result = await response.json();
        
        if (response.ok) {
            showNotification(`Welcome to OnlyCats, ${userData.firstName}! 🎉`);
            localStorage.setItem('authToken', result.token);
            localStorage.setItem('userProfile', JSON.stringify(result.user));
            
            // Hide landing page and show profile creation
            document.getElementById('landing').style.display = 'none';
            document.getElementById('app').style.display = 'block';
            document.getElementById('profileForm').classList.remove('hidden');
            
        } else {
            throw new Error(result.message || 'Registration failed');
        }
        
    } catch (error) {
        console.error('Registration error:', error);
        showNotification('Registration failed. Please try again.', 'error');
    }
}

// Login existing user with Google
async function loginWithGoogle(userData) {
    try {
        const response = await fetch('/api/auth/google/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(userData)
        });
        
        const result = await response.json();
        
        if (response.ok) {
            showNotification(`Welcome back! 🎉`);
            localStorage.setItem('authToken', result.token);
            localStorage.setItem('userProfile', JSON.stringify(result.user));
            
            // Hide landing page and show main app
            document.getElementById('landing').style.display = 'none';
            document.getElementById('app').style.display = 'block';
            document.getElementById('feed').classList.remove('hidden');
            
            // Load user's feed
            loadUserFeed();
            
        } else {
            throw new Error(result.message || 'Login failed');
        }
        
    } catch (error) {
        console.error('Login error:', error);
        showNotification('Login failed. Please try again.', 'error');
    }
}

// Sign out
async function signOut() {
    try {
        if (googleAuth) {
            await googleAuth.signOut();
        }
        
        // Clear local storage
        localStorage.removeItem('authToken');
        localStorage.removeItem('userProfile');
        
        // Show landing page
        document.getElementById('landing').style.display = 'block';
        document.getElementById('app').style.display = 'none';
        
        showNotification('Signed out successfully');
        
    } catch (error) {
        console.error('Sign out error:', error);
        showNotification('Sign out failed', 'error');
    }
}

// Check if user is already authenticated
function checkAuthStatus() {
    const token = localStorage.getItem('authToken');
    const userProfile = localStorage.getItem('userProfile');
    
    if (token && userProfile) {
        // User is already logged in
        document.getElementById('landing').style.display = 'none';
        document.getElementById('app').style.display = 'block';
        document.getElementById('feed').classList.remove('hidden');
        
        // Load user's feed
        loadUserFeed();
    }
}

// Load user's feed (placeholder)
function loadUserFeed() {
    // This would normally load posts from the server
    console.log('Loading user feed...');
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    checkAuthStatus();
    
    // Load Google API if not already loaded
    if (typeof gapi === 'undefined') {
        const script = document.createElement('script');
        script.src = 'https://apis.google.com/js/api.js';
        script.onload = initGoogleAuth;
        document.head.appendChild(script);
    } else {
        initGoogleAuth();
    }
});

// Make functions globally available
window.initGoogleAuth = initGoogleAuth;
window.handleGoogleSignUp = handleGoogleSignUp;
window.handleGoogleSignIn = handleGoogleSignIn;
window.signOut = signOut;
