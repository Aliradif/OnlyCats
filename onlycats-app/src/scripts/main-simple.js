// OnlyCats App - Minimal Working Version
class OnlyCatsApp {
    constructor() {
        this.isAuthenticated = false;
        this.currentUser = null;
        this.posts = [];
        
        // Initialize when DOM is ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.init());
        } else {
            this.init();
        }
    }

    init() {
        console.log('OnlyCats App initializing...');
        
        // Initialize UI elements
        this.initUI();
        
        // Initialize dark mode
        this.initDarkMode();
        
        // Initialize navigation
        this.initNavigation();
        
        console.log('OnlyCats App initialized successfully');
    }

    initUI() {
        // Setup basic UI event listeners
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
                this.showExplorePage();
            });
        }
    }

    initNavigation() {
        const feedBtn = document.getElementById('feedBtn');
        const profileBtn = document.getElementById('profileBtn');
        const homeBtn = document.getElementById('homeBtn');
        const discoverBtn = document.getElementById('discoverBtn');
        const backToHomeBtn = document.getElementById('backToHomeBtn');
        
        if (feedBtn) {
            feedBtn.addEventListener('click', () => this.showFeed());
        }
        if (profileBtn) {
            profileBtn.addEventListener('click', () => this.showProfile());
        }
        if (homeBtn) {
            homeBtn.addEventListener('click', () => this.showHome());
        }
        if (discoverBtn) {
            discoverBtn.addEventListener('click', () => this.showDiscover());
        }
        if (backToHomeBtn) {
            backToHomeBtn.addEventListener('click', () => this.showHome());
        }

        // Logo navigation
        const mainLogo = document.querySelector('.logo');
        const smallLogo = document.querySelector('.logo-small');
        
        if (mainLogo) {
            mainLogo.style.cursor = 'pointer';
            mainLogo.addEventListener('click', () => this.showHome());
        }
        
        if (smallLogo) {
            smallLogo.style.cursor = 'pointer';
            smallLogo.addEventListener('click', () => this.showHome());
        }
    }

    initDarkMode() {
        const savedMode = localStorage.getItem('darkMode');
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        
        if (savedMode === 'true' || (!savedMode && prefersDark)) {
            document.documentElement.classList.add('dark');
        }

        // Setup dark mode toggle
        const darkModeBtn = document.getElementById('darkModeToggle');
        if (darkModeBtn) {
            darkModeBtn.addEventListener('click', () => {
                this.toggleDarkMode();
            });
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
        console.log('Showing auth modal:', type);
        
        // Create a simple modal
        const modal = document.createElement('div');
        modal.className = 'auth-modal';
        modal.innerHTML = `
            <div class="modal-backdrop" onclick="this.parentElement.remove()"></div>
            <div class="modal-content">
                <h2>${type === 'login' ? 'Login' : 'Join OnlyCats'}</h2>
                <form>
                    <input type="email" placeholder="Email" required>
                    <input type="password" placeholder="Password" required>
                    ${type === 'register' ? '<input type="text" placeholder="Username" required>' : ''}
                    <button type="submit" class="btn btn-primary">${type === 'login' ? 'Login' : 'Sign Up'}</button>
                </form>
                <p>
                    ${type === 'login' ? 
                        'Don\'t have an account? <a href="#" onclick="window.onlyCatsApp.showAuthModal(\'register\')">Sign up</a>' : 
                        'Already have an account? <a href="#" onclick="window.onlyCatsApp.showAuthModal(\'login\')">Login</a>'
                    }
                </p>
                <button class="modal-close" onclick="this.parentElement.parentElement.remove()">&times;</button>
            </div>
        `;
        
        document.body.appendChild(modal);
    }

    showExplorePage() {
        console.log('Showing explore page');
        this.hideAllPages();
        
        const explorePage = document.getElementById('explorePage');
        if (explorePage) {
            explorePage.classList.remove('hidden');
        }
        
        const header = document.querySelector('.header');
        if (header) {
            header.classList.remove('hidden');
        }
    }

    showFeed() {
        console.log('Showing feed');
        this.hideAllPages();
        
        const feedPage = document.getElementById('feedPage');
        if (feedPage) {
            feedPage.classList.remove('hidden');
        }
        
        const header = document.querySelector('.header');
        if (header) {
            header.classList.remove('hidden');
        }
    }

    showProfile() {
        console.log('Showing profile');
        this.hideAllPages();
        
        const profilePage = document.getElementById('profilePage');
        if (profilePage) {
            profilePage.classList.remove('hidden');
        }
        
        const header = document.querySelector('.header');
        if (header) {
            header.classList.remove('hidden');
        }
    }

    showHome() {
        console.log('Showing home');
        if (this.isAuthenticated) {
            this.showFeed();
        } else {
            this.showLanding();
        }
    }

    showLanding() {
        console.log('Showing landing page');
        this.hideAllPages();
        
        const landingPage = document.querySelector('.landing-page');
        if (landingPage) {
            landingPage.classList.remove('hidden');
        }
        
        const header = document.querySelector('.header');
        if (header) {
            header.classList.add('hidden');
        }
    }

    showDiscover() {
        console.log('Showing discover page');
        this.hideAllPages();
        
        const discoverPage = document.getElementById('discoverPage');
        if (discoverPage) {
            discoverPage.classList.remove('hidden');
        }
        
        const header = document.querySelector('.header');
        if (header) {
            header.classList.remove('hidden');
        }
    }

    hideAllPages() {
        const pages = [
            '.landing-page',
            '#feedPage',
            '#profilePage',
            '#explorePage',
            '#discoverPage'
        ];
        
        pages.forEach(selector => {
            const page = document.querySelector(selector);
            if (page) {
                page.classList.add('hidden');
            }
        });
    }

    showNotification(message, type = 'info') {
        console.log('Notification:', message, type);
        
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 12px 20px;
            background: var(--success-color);
            color: white;
            border-radius: 8px;
            z-index: 10000;
            opacity: 0;
            transform: translateX(100%);
            transition: all 0.3s ease;
        `;
        
        document.body.appendChild(notification);
        
        // Animate in
        setTimeout(() => {
            notification.style.opacity = '1';
            notification.style.transform = 'translateX(0)';
        }, 100);
        
        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.onlyCatsApp = new OnlyCatsApp();
});
