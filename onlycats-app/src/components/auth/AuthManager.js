import { createLoginForm } from './login.js';
import { createRegisterForm } from './register.js';

class AuthManager {
    constructor() {
        this.modal = null;
        this.currentForm = 'login';
        this.isAuthenticated = false;
        this.currentUser = null;
        
        this.init();
    }

    init() {
        // Check if user is already authenticated
        const token = localStorage.getItem('token');
        if (token) {
            this.validateToken(token);
        }

        // Listen for auth events
        window.addEventListener('authSuccess', this.handleAuthSuccess.bind(this));
        window.addEventListener('switchForm', this.handleFormSwitch.bind(this));
        window.addEventListener('logout', this.handleLogout.bind(this));
        
        this.createModal();
    }

    async validateToken(token) {
        try {
            const API_BASE_URL = window.location.hostname === 'localhost' 
                ? 'http://localhost:5000/api'
                : 'https://your-railway-app.up.railway.app/api'; // Replace with your actual URL
                
            const response = await fetch(`${API_BASE_URL}/auth/verify`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            
            if (response.ok) {
                const userData = await response.json();
                this.setAuthenticated(userData);
            } else {
                this.clearAuth();
            }
        } catch (error) {
            console.error('Token validation failed:', error);
            this.clearAuth();
        }
    }

    createModal() {
        this.modal = document.createElement('div');
        this.modal.className = 'modal-container hidden';
        this.modal.innerHTML = `
            <div class="modal-backdrop" data-close-modal="true"></div>
            <div class="modal-content">
                <button class="modal-close" data-close-modal="true">&times;</button>
                <div class="modal-body">
                    <!-- Form content will be inserted here -->
                </div>
            </div>
        `;

        // Add event listeners for closing modal
        this.modal.addEventListener('click', (e) => {
            if (e.target.dataset.closeModal) {
                this.hideModal();
            }
        });

        document.body.appendChild(this.modal);
        this.updateModalContent();
    }

    updateModalContent() {
        const modalBody = this.modal.querySelector('.modal-body');
        modalBody.innerHTML = '';
        
        if (this.currentForm === 'login') {
            modalBody.appendChild(createLoginForm());
        } else {
            modalBody.appendChild(createRegisterForm());
        }
    }

    showModal(formType = 'login') {
        this.currentForm = formType;
        this.updateModalContent();
        this.modal.classList.remove('hidden');
        document.body.style.overflow = 'hidden'; // Prevent background scrolling
    }

    hideModal() {
        this.modal.classList.add('hidden');
        document.body.style.overflow = ''; // Restore scrolling
    }

    handleAuthSuccess(event) {
        const userData = event.detail;
        this.setAuthenticated(userData);
        this.hideModal();
        this.updateUI();
        this.showNotification('Welcome to OnlyCats!', 'success');
    }

    handleFormSwitch(event) {
        this.currentForm = event.detail;
        this.updateModalContent();
    }

    handleLogout() {
        this.clearAuth();
        this.updateUI();
        this.showNotification('Logged out successfully', 'info');
        
        // Redirect to landing page
        document.getElementById('app').style.display = 'none';
        document.getElementById('landing').style.display = 'block';
    }

    setAuthenticated(userData) {
        this.isAuthenticated = true;
        this.currentUser = userData.user;
        localStorage.setItem('user', JSON.stringify(userData.user));
    }

    clearAuth() {
        this.isAuthenticated = false;
        this.currentUser = null;
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    }

    updateUI() {
        const app = document.getElementById('app');
        const landing = document.getElementById('landing');
        
        if (this.isAuthenticated) {
            landing.style.display = 'none';
            app.style.display = 'block';
            
            // Update user-specific UI elements
            this.updateUserProfile();
        } else {
            app.style.display = 'none';
            landing.style.display = 'block';
        }
    }

    async updateUserProfile() {
        try {
            const API_BASE_URL = window.location.hostname === 'localhost' 
                ? 'http://localhost:5000/api'
                : 'https://your-railway-app.up.railway.app/api'; // Replace with your actual URL
                
            // Check if user has pets
            const response = await fetch(`${API_BASE_URL}/pets`, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });
            
            if (response.ok) {
                const pets = await response.json();
                if (pets.length === 0) {
                    // Show profile creation form if no pets
                    this.showProfileCreation();
                } else {
                    // Show feed if pets exist
                    this.showFeed();
                }
            }
        } catch (error) {
            console.error('Error checking user pets:', error);
            this.showProfileCreation();
        }
    }

    showProfileCreation() {
        document.getElementById('profileForm').classList.remove('hidden');
        document.getElementById('feed').classList.add('hidden');
        document.getElementById('profilePage').classList.add('hidden');
    }

    showFeed() {
        document.getElementById('profileForm').classList.add('hidden');
        document.getElementById('feed').classList.remove('hidden');
        document.getElementById('profilePage').classList.add('hidden');
    }

    showProfile() {
        document.getElementById('profileForm').classList.add('hidden');
        document.getElementById('feed').classList.add('hidden');
        document.getElementById('profilePage').classList.remove('hidden');
    }

    showNotification(message, type = 'info') {
        const notification = document.getElementById('notification');
        notification.textContent = message;
        notification.className = `notification ${type} show`;
        
        setTimeout(() => {
            notification.classList.remove('show');
        }, 3000);
    }

    // Public methods for external use
    requireAuth() {
        if (!this.isAuthenticated) {
            this.showModal('login');
            return false;
        }
        return true;
    }

    getCurrentUser() {
        return this.currentUser;
    }

    isUserAuthenticated() {
        return this.isAuthenticated;
    }
}

// Create and export singleton instance
const authManager = new AuthManager();
export default authManager;