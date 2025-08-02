// OnlyCats Main Application Script
// This file handles the main application logic and page interactions

import { API_CONFIG } from '../config.js';

class OnlyCatsApp {
    constructor() {
        this.currentUser = null;
        this.isAuthenticated = false;
        this.currentView = 'landing';
        
        this.init();
    }

    init() {
        console.log('🐱 OnlyCats App Initializing...');
        
        // Check authentication status
        this.checkAuthStatus();
        
        // Bind event listeners
        this.bindEventListeners();
        
        // Initialize UI
        this.initializeUI();
        
        console.log('✅ OnlyCats App Ready!');
    }

    checkAuthStatus() {
        const token = localStorage.getItem('token');
        const userData = localStorage.getItem('user');
        
        if (token && userData) {
            try {
                this.currentUser = JSON.parse(userData);
                this.isAuthenticated = true;
                console.log('User authenticated:', this.currentUser.username);
            } catch (error) {
                console.error('Error parsing user data:', error);
                this.clearAuth();
            }
        }
    }

    bindEventListeners() {
        // Landing page buttons
        const joinPrideBtn = document.getElementById('joinPrideBtn');
        const loginBtn = document.getElementById('loginBtn');
        const exploreFeedBtn = document.getElementById('exploreFeedBtn');

        if (joinPrideBtn) {
            joinPrideBtn.addEventListener('click', () => {
                console.log('Join Pride clicked');
                this.showAuthModal('register');
            });
        }

        if (loginBtn) {
            loginBtn.addEventListener('click', () => {
                console.log('Login clicked');
                this.showAuthModal('login');
            });
        }

        if (exploreFeedBtn) {
            exploreFeedBtn.addEventListener('click', () => {
                console.log('Explore Feed clicked');
                if (this.isAuthenticated) {
                    this.showFeed();
                } else {
                    this.showAuthModal('login');
                }
            });
        }

        // Navigation buttons
        const feedBtn = document.getElementById('feedBtn');
        const profileBtn = document.getElementById('profileBtn');
        const homeBtn = document.getElementById('homeBtn');

        if (feedBtn) {
            feedBtn.addEventListener('click', () => this.showFeed());
        }

        if (profileBtn) {
            profileBtn.addEventListener('click', () => this.showProfile());
        }

        if (homeBtn) {
            homeBtn.addEventListener('click', () => this.showHome());
        }

        // Listen for authentication events
        window.addEventListener('authSuccess', (event) => {
            console.log('Authentication successful:', event.detail);
            this.handleAuthSuccess(event.detail);
        });

        window.addEventListener('logout', () => {
            this.handleLogout();
        });
    }

    initializeUI() {
        if (this.isAuthenticated) {
            this.showApp();
        } else {
            this.showLanding();
        }
    }

    showAuthModal(type = 'login') {
        console.log(`Showing auth modal: ${type}`);
        
        const modalContainer = document.getElementById('modal-container');
        if (!modalContainer) {
            console.error('Modal container not found!');
            return;
        }

        // Create modal HTML
        modalContainer.innerHTML = `
            <div class="modal-backdrop" onclick="closeAuthModal()"></div>
            <div class="modal-content">
                <button class="modal-close" onclick="closeAuthModal()">&times;</button>
                <div class="modal-body" id="modal-body">
                    <!-- Auth form will be inserted here -->
                </div>
            </div>
        `;

        // Show modal
        modalContainer.classList.remove('hidden');
        document.body.style.overflow = 'hidden';

        // Load the appropriate form
        this.loadAuthForm(type);

        // Make closeAuthModal globally available
        window.closeAuthModal = () => {
            modalContainer.classList.add('hidden');
            document.body.style.overflow = '';
        };
    }

    loadAuthForm(type) {
        const modalBody = document.getElementById('modal-body');
        
        if (type === 'register') {
            modalBody.innerHTML = `
                <form class="auth-form" id="registerForm">
                    <h2>Join the Pride! 🐱</h2>
                    <div class="form-group">
                        <label class="form-label" for="regUsername">Username</label>
                        <input type="text" id="regUsername" class="form-input" required minlength="3">
                    </div>
                    <div class="form-group">
                        <label class="form-label" for="regEmail">Email</label>
                        <input type="email" id="regEmail" class="form-input" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label" for="regPassword">Password</label>
                        <input type="password" id="regPassword" class="form-input" required minlength="6">
                    </div>
                    <div class="form-group">
                        <label class="form-label" for="regConfirmPassword">Confirm Password</label>
                        <input type="password" id="regConfirmPassword" class="form-input" required>
                    </div>
                    <button type="submit" class="btn btn-primary">Create Account</button>
                    <p class="form-footer">
                        Already have an account? <a href="#" onclick="showLoginForm()">Log In</a>
                    </p>
                </form>
            `;
            
            document.getElementById('registerForm').addEventListener('submit', (e) => {
                this.handleRegister(e);
            });
            
        } else {
            modalBody.innerHTML = `
                <form class="auth-form" id="loginForm">
                    <h2>Welcome Back! 🐱</h2>
                    <div class="form-group">
                        <label class="form-label" for="loginEmail">Email</label>
                        <input type="email" id="loginEmail" class="form-input" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label" for="loginPassword">Password</label>
                        <input type="password" id="loginPassword" class="form-input" required>
                    </div>
                    <button type="submit" class="btn btn-primary">Log In</button>
                    <p class="form-footer">
                        Don't have an account? <a href="#" onclick="showRegisterForm()">Sign Up</a>
                    </p>
                </form>
            `;
            
            document.getElementById('loginForm').addEventListener('submit', (e) => {
                this.handleLogin(e);
            });
        }

        // Make form switching globally available
        window.showLoginForm = () => this.loadAuthForm('login');
        window.showRegisterForm = () => this.loadAuthForm('register');
    }

    async handleLogin(event) {
        event.preventDefault();
        
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;
        
        try {
            console.log('Attempting login...');
            const response = await fetch(`${API_CONFIG.BASE_URL}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.message || 'Login failed');
            }

            // Store authentication data
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            
            // Update app state
            this.currentUser = data.user;
            this.isAuthenticated = true;
            
            // Trigger success event
            window.dispatchEvent(new CustomEvent('authSuccess', { detail: data }));
            
        } catch (error) {
            console.error('Login error:', error);
            this.showNotification(error.message, 'error');
        }
    }

    async handleRegister(event) {
        event.preventDefault();
        
        const username = document.getElementById('regUsername').value;
        const email = document.getElementById('regEmail').value;
        const password = document.getElementById('regPassword').value;
        const confirmPassword = document.getElementById('regConfirmPassword').value;
        
        if (password !== confirmPassword) {
            this.showNotification('Passwords do not match', 'error');
            return;
        }

        try {
            console.log('Attempting registration...');
            const response = await fetch(`${API_CONFIG.BASE_URL}/auth/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ username, email, password })
            });

            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.message || 'Registration failed');
            }

            // Auto login after successful registration
            this.showNotification('Account created successfully! Logging you in...', 'success');
            
            // Store authentication data
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            
            // Update app state
            this.currentUser = data.user;
            this.isAuthenticated = true;
            
            // Trigger success event
            window.dispatchEvent(new CustomEvent('authSuccess', { detail: data }));
            
        } catch (error) {
            console.error('Registration error:', error);
            this.showNotification(error.message, 'error');
        }
    }

    handleAuthSuccess(data) {
        console.log('Handling auth success:', data);
        
        // Close modal
        window.closeAuthModal();
        
        // Show success message
        this.showNotification(`Welcome to OnlyCats, ${data.user.username}! 🐱`, 'success');
        
        // Transition to app
        setTimeout(() => {
            this.showApp();
        }, 1000);
    }

    handleLogout() {
        console.log('Logging out...');
        
        // Clear authentication data
        this.clearAuth();
        
        // Show message
        this.showNotification('Logged out successfully', 'info');
        
        // Return to landing
        this.showLanding();
    }

    clearAuth() {
        this.currentUser = null;
        this.isAuthenticated = false;
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    }

    showLanding() {
        console.log('Showing landing page');
        document.getElementById('landing').style.display = 'block';
        document.getElementById('app').style.display = 'none';
        this.currentView = 'landing';
    }

    showApp() {
        console.log('Showing main app');
        document.getElementById('landing').style.display = 'none';
        document.getElementById('app').style.display = 'block';
        
        // Show profile creation if no pets, otherwise show feed
        this.checkUserSetup();
    }

    async checkUserSetup() {
        try {
            const response = await fetch(`${API_CONFIG.BASE_URL}/pets`, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });
            
            if (response.ok) {
                const pets = await response.json();
                if (pets.length === 0) {
                    this.showProfileCreation();
                } else {
                    this.showFeed();
                }
            } else {
                this.showProfileCreation();
            }
        } catch (error) {
            console.error('Error checking user setup:', error);
            this.showProfileCreation();
        }
    }

    showProfileCreation() {
        console.log('Showing profile creation');
        document.getElementById('profileForm').classList.remove('hidden');
        document.getElementById('feed').classList.add('hidden');
        document.getElementById('profilePage').classList.add('hidden');
        this.currentView = 'profile-creation';
    }

    showFeed() {
        console.log('Showing feed');
        document.getElementById('profileForm').classList.add('hidden');
        document.getElementById('feed').classList.remove('hidden');
        document.getElementById('profilePage').classList.add('hidden');
        this.currentView = 'feed';
        
        // Load feed content
        this.loadFeed();
    }

    showProfile() {
        console.log('Showing profile');
        document.getElementById('profileForm').classList.add('hidden');
        document.getElementById('feed').classList.add('hidden');
        document.getElementById('profilePage').classList.remove('hidden');
        this.currentView = 'profile';
        
        // Load profile content
        this.loadProfile();
    }

    showHome() {
        if (this.isAuthenticated) {
            this.showFeed();
        } else {
            this.showLanding();
        }
    }

    async loadFeed() {
        // This would load posts from the API
        console.log('Loading feed...');
        // Implementation would go here
    }

    async loadProfile() {
        // This would load user profile from the API
        console.log('Loading profile...');
        // Implementation would go here
    }

    showNotification(message, type = 'info') {
        const notification = document.getElementById('notification');
        if (!notification) return;
        
        notification.textContent = message;
        notification.className = `notification ${type} show`;
        
        setTimeout(() => {
            notification.classList.remove('show');
        }, 3000);
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.onlyCatsApp = new OnlyCatsApp();
});

// Export for use in other modules
export default OnlyCatsApp;