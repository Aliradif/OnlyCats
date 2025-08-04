// OnlyCats Main Simple Application Script
console.log('🐱 OnlyCats Simple App Loading...');

class OnlyCatsApp {
    constructor() {
        console.log('OnlyCatsApp constructor called');
        this.currentUser = null;
        this.isAuthenticated = false;
        this.currentView = 'landing';
        
        // Wait for DOM to be ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.init());
        } else {
            this.init();
        }
    }

    init() {
        console.log('🐱 OnlyCats App Initializing...');
        
        // Bind event listeners
        this.bindEventListeners();
        
        // Initialize UI
        this.initializeUI();
        
        console.log('✅ OnlyCats App Ready!');
    }

    bindEventListeners() {
        console.log('Binding event listeners...');
        
        // Landing page buttons
        const joinPrideBtn = document.getElementById('joinPrideBtn');
        const loginBtn = document.getElementById('loginBtn');
        const exploreFeedBtn = document.getElementById('exploreFeedBtn');

        console.log('Button elements found:', {
            joinPrideBtn: !!joinPrideBtn,
            loginBtn: !!loginBtn,
            exploreFeedBtn: !!exploreFeedBtn
        });

        if (joinPrideBtn) {
            joinPrideBtn.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Join Pride clicked');
                this.showAuthModal('register');
            });
        }

        if (loginBtn) {
            loginBtn.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Login clicked');
                this.showAuthModal('login');
            });
        }

        if (exploreFeedBtn) {
            exploreFeedBtn.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Explore Feed clicked');
                this.showFeed(); // Changed to showFeed instead of showExplorePage
            });
        }

        // Navigation buttons
        const feedBtn = document.getElementById('feedBtn');
        const profileBtn = document.getElementById('profileBtn');
        const homeBtn = document.getElementById('homeBtn');
        const discoverBtn = document.getElementById('discoverBtn');
        const backToHomeBtn = document.getElementById('backToHomeBtn');

        if (feedBtn) {
            feedBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.showFeed();
            });
        }

        if (profileBtn) {
            profileBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.showProfile();
            });
        }

        if (homeBtn) {
            homeBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.showHome();
            });
        }

        if (discoverBtn) {
            discoverBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.showDiscover();
            });
        }

        if (backToHomeBtn) {
            backToHomeBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.showHome();
            });
        }

        // Dark mode toggle
        const darkModeBtn = document.getElementById('darkModeToggle');
        if (darkModeBtn) {
            darkModeBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.toggleDarkMode();
            });
        }
    }

    initializeUI() {
        console.log('Initializing UI...');
        
        // Initialize dark mode
        this.initDarkMode();
        
        // Show landing by default
        this.showLanding();
    }

    initDarkMode() {
        // Check for saved dark mode preference
        const savedDarkMode = localStorage.getItem('darkMode');
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        
        if (savedDarkMode === 'true' || (savedDarkMode === null && prefersDark)) {
            document.documentElement.classList.add('dark');
        }
    }

    toggleDarkMode() {
        const isDark = document.documentElement.classList.toggle('dark');
        localStorage.setItem('darkMode', isDark.toString());
        
        // Update toggle button icon
        const toggleBtn = document.getElementById('darkModeToggle');
        if (toggleBtn) {
            toggleBtn.innerHTML = isDark ? '☀️' : '🌙';
        }
        
        this.showNotification(isDark ? 'Dark mode enabled 🌙' : 'Light mode enabled ☀️', 'success');
    }

    showAuthModal(type = 'login') {
        console.log('Showing auth modal: ' + type);
        
        // Create modal
        const modal = document.createElement('div');
        modal.className = 'modal-container';
        modal.innerHTML = 
            '<div class="modal-backdrop" onclick="this.parentElement.remove()"></div>' +
            '<div class="modal-content">' +
                '<button class="modal-close" onclick="this.parentElement.parentElement.remove()">&times;</button>' +
                '<div class="modal-body">' +
                    '<form class="auth-form">' +
                        '<h2>' + (type === 'login' ? 'Welcome Back! 🐱' : 'Join the Pride! 🦁') + '</h2>' +
                        '<div class="form-group">' +
                            '<label class="form-label">Email</label>' +
                            '<input type="email" class="form-input" required>' +
                        '</div>' +
                        '<div class="form-group">' +
                            '<label class="form-label">Password</label>' +
                            '<input type="password" class="form-input" required>' +
                        '</div>' +
                        '<button type="submit" class="btn btn-primary">' +
                            (type === 'login' ? 'Log In' : 'Create Account') +
                        '</button>' +
                        '<p class="form-footer">' +
                            (type === 'login' ? 
                                'Don\'t have an account? <a href="#" onclick="window.onlyCatsApp.showAuthModal(\'register\')">Sign up</a>' : 
                                'Already have an account? <a href="#" onclick="window.onlyCatsApp.showAuthModal(\'login\')">Login</a>'
                            ) +
                        '</p>' +
                    '</form>' +
                '</div>' +
            '</div>';
        
        modal.style.cssText = 
            'position: fixed;' +
            'top: 0;' +
            'left: 0;' +
            'right: 0;' +
            'bottom: 0;' +
            'background: rgba(0, 0, 0, 0.5);' +
            'display: flex;' +
            'align-items: center;' +
            'justify-content: center;' +
            'z-index: 1000;';
        
        document.body.appendChild(modal);
        
        // Handle form submission
        const form = modal.querySelector('.auth-form');
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.showNotification('Authentication successful! 🎉', 'success');
            modal.remove();
            this.showExplorePage();
        });
    }

    showExplorePage() {
        console.log('Showing explore page');
        this.hideAllPages();
        const explorePage = document.getElementById('explorePage');
        if (explorePage) {
            explorePage.classList.remove('hidden');
            explorePage.style.display = 'block';
        }
        this.currentView = 'explore';
    }

    showFeed() {
        console.log('Showing feed');
        this.hideAllPages();
        const feedPage = document.getElementById('feed');
        if (feedPage) {
            feedPage.classList.remove('hidden');
            feedPage.style.display = 'block';
        }
        this.currentView = 'feed';
    }

    showProfile() {
        console.log('Showing profile');
        this.hideAllPages();
        const profilePage = document.getElementById('profilePage');
        if (profilePage) {
            profilePage.classList.remove('hidden');
            profilePage.style.display = 'block';
        }
        this.currentView = 'profile';
    }

    showDiscover() {
        console.log('Showing discover');
        this.hideAllPages();
        const discoverPage = document.getElementById('discoverPage');
        if (discoverPage) {
            discoverPage.classList.remove('hidden');
            discoverPage.style.display = 'block';
        }
        this.currentView = 'discover';
    }

    showHome() {
        console.log('Showing home/landing');
        this.showLanding();
    }

    showLanding() {
        console.log('Showing landing page');
        this.hideAllPages();
        // Show landing content (assuming it's the default visible content)
        this.currentView = 'landing';
    }

    hideAllPages() {
        const pages = ['feed', 'profilePage', 'explorePage', 'discoverPage'];
        pages.forEach(pageId => {
            const page = document.getElementById(pageId);
            if (page) {
                page.classList.add('hidden');
                page.style.display = 'none';
            }
        });
    }

    showNotification(message, type = 'info') {
        console.log('Notification: ' + message);
        
        // Remove existing notifications
        const existingNotifications = document.querySelectorAll('.notification-simple');
        existingNotifications.forEach(n => n.remove());
        
        // Create notification
        const notification = document.createElement('div');
        notification.className = 'notification-simple ' + type;
        notification.textContent = message;
        
        // Style the notification
        notification.style.cssText = 
            'position: fixed;' +
            'top: 20px;' +
            'right: 20px;' +
            'background: ' + (type === 'success' ? '#4CAF50' : type === 'error' ? '#f44336' : '#2196F3') + ';' +
            'color: white;' +
            'padding: 15px 20px;' +
            'border-radius: 5px;' +
            'z-index: 10000;' +
            'box-shadow: 0 2px 10px rgba(0,0,0,0.2);' +
            'animation: slideIn 0.3s ease-out;';
        
        // Add animation styles if not already present
        if (!document.querySelector('#notification-styles')) {
            const styles = document.createElement('style');
            styles.id = 'notification-styles';
            styles.textContent = `
                @keyframes slideIn {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
            `;
            document.head.appendChild(styles);
        }
        
        document.body.appendChild(notification);
        
        // Auto-remove after 3 seconds
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }
}

// Global close function for modals
window.closeAuthModal = function() {
    const modal = document.querySelector('.modal-container');
    if (modal) {
        modal.remove();
    }
};

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, creating OnlyCatsApp instance...');
    window.onlyCatsApp = new OnlyCatsApp();
});

console.log('OnlyCats Simple script loaded ✅');
