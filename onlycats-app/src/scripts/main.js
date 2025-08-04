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
                this.showFeed(); // Changed from showExplorePage to showFeed
            });
        }

        // Navigation buttons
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

        // Listen for authentication events
        window.addEventListener('authSuccess', (event) => {
            console.log('Authentication successful:', event.detail);
            this.handleAuthSuccess(event.detail);
        });

        window.addEventListener('logout', () => {
            this.handleLogout();
        });

        // Feed media upload functionality
        this.initFeedFeatures();
    }

    initializeUI() {
        console.log('Initializing UI...');
        
        // Initialize dark mode
        this.initDarkMode();
        
        if (this.isAuthenticated) {
            this.showApp();
        } else {
            this.showLanding();
        }
    }

    initDarkMode() {
        // Check for saved dark mode preference
        const savedDarkMode = localStorage.getItem('darkMode');
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        
        if (savedDarkMode === 'true' || (savedDarkMode === null && prefersDark)) {
            document.documentElement.classList.add('dark');
        }

        // Create dark mode toggle button in header if not exists
        // Removed dark mode toggle as per user request
    }

    /* Removed createDarkModeToggle function as per user request
    createDarkModeToggle() {
        // Add dark mode toggle to header
        const header = document.querySelector('.header');
        if (header && !document.getElementById('darkModeToggle')) {
            const darkModeBtn = document.createElement('button');
            darkModeBtn.id = 'darkModeToggle';
            darkModeBtn.className = 'nav-btn';
            darkModeBtn.innerHTML = document.documentElement.classList.contains('dark') ? '☀️' : '🌙';
            darkModeBtn.title = 'Toggle Dark Mode';
            darkModeBtn.style.fontSize = '1.2rem';
            
            darkModeBtn.addEventListener('click', () => {
                this.toggleDarkMode();
            });
            
            const navMenu = header.querySelector('.nav-menu');
            if (navMenu) {
                navMenu.appendChild(darkModeBtn);
            }
        }
    } */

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

    createImageLightbox() {
        // Create lightbox HTML if it doesn't exist
        if (!document.getElementById('imageLightbox')) {
            const lightbox = document.createElement('div');
            lightbox.id = 'imageLightbox';
            lightbox.className = 'image-lightbox hidden';
            lightbox.innerHTML = `
                <div class="lightbox-backdrop" onclick="this.parentElement.classList.add('hidden')"></div>
                <div class="lightbox-content">
                    <button class="lightbox-close" onclick="this.parentElement.parentElement.classList.add('hidden')">&times;</button>
                    <img id="lightboxImage" src="" alt="Lightbox Image">
                </div>
            `;
            document.body.appendChild(lightbox);
        }
    }

    openImageLightbox(imageSrc) {
        this.createImageLightbox();
        const lightbox = document.getElementById('imageLightbox');
        const lightboxImage = document.getElementById('lightboxImage');
        
        lightboxImage.src = imageSrc;
        lightbox.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }

    initImageLightbox() {
        // Create lightbox if it doesn't exist
        this.createImageLightbox();
        
        // Add click event listeners to all images in posts
        document.addEventListener('click', (e) => {
            if (e.target.tagName === 'IMG' && 
                (e.target.closest('.post') || e.target.closest('.feed-item') || e.target.closest('.user-post'))) {
                e.preventDefault();
                this.openImageLightbox(e.target.src);
            }
        });

        // Close lightbox with escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                const lightbox = document.getElementById('imageLightbox');
                if (lightbox && !lightbox.classList.contains('hidden')) {
                    lightbox.classList.add('hidden');
                    document.body.style.overflow = '';
                }
            }
        });
    }

    initLogoNavigation() {
        // Make main logo clickable to return home
        const mainLogo = document.querySelector('.logo');
        const smallLogo = document.querySelector('.logo-small');
        
        if (mainLogo) {
            mainLogo.style.cursor = 'pointer';
            mainLogo.addEventListener('click', () => {
                this.showHome();
            });
        }
        
        if (smallLogo) {
            smallLogo.style.cursor = 'pointer';
            smallLogo.addEventListener('click', () => {
                this.showHome();
            });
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
        modalContainer.style.display = 'flex';
        document.body.style.overflow = 'hidden';

        // Load the appropriate form
        this.loadAuthForm(type);

        // Make closeAuthModal globally available
        window.closeAuthModal = () => {
            modalContainer.classList.add('hidden');
            modalContainer.style.display = 'none';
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
        
        // Removed dark mode toggle as per user request
        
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
        document.getElementById('explorePage').classList.add('hidden');
        this.currentView = 'profile-creation';
    }

    showFeed() {
        console.log('Showing feed');
        document.getElementById('landing').style.display = 'none';
        document.getElementById('app').style.display = 'block';
        document.getElementById('profileForm').classList.add('hidden');
        document.getElementById('feed').classList.remove('hidden');
        document.getElementById('profilePage').classList.add('hidden');
        document.getElementById('explorePage').classList.add('hidden');
        
        // Hide discover page if it exists
        const discoverPage = document.getElementById('discoverPage');
        if (discoverPage) {
            discoverPage.classList.add('hidden');
        }
        
        this.currentView = 'feed';
        
        // Show the login prompt notice if not authenticated
        const exploreNotice = document.getElementById('exploreNotice');
        if (exploreNotice) {
            exploreNotice.style.display = this.isAuthenticated ? 'none' : 'block';
        }

        // Show/hide explore post creator based on authentication
        const explorePostCreator = document.getElementById('explorePostCreator');
        if (explorePostCreator) {
            explorePostCreator.style.display = this.isAuthenticated ? 'block' : 'none';
        }

        // Initialize explore page media functionality
        this.initExploreFeatures();

        // Initialize image lightbox functionality
        this.initImageLightbox();

        // Initialize logo click to home functionality
        this.initLogoNavigation();
        
        // Load explore content
        this.loadExplorePosts();
    }

    showProfile() {
        console.log('Showing profile');
        document.getElementById('profileForm').classList.add('hidden');
        document.getElementById('feed').classList.add('hidden');
        document.getElementById('profilePage').classList.remove('hidden');
        document.getElementById('explorePage').classList.add('hidden');
        
        // Hide discover page if it exists
        const discoverPage = document.getElementById('discoverPage');
        if (discoverPage) {
            discoverPage.classList.add('hidden');
        }
        
        this.currentView = 'profile';
        
        // Load profile content
        this.loadProfile();
    }

    showExplorePage() {
        console.log('Showing explore page');
        document.getElementById('landing').style.display = 'none';
        document.getElementById('app').style.display = 'block';
        document.getElementById('profileForm').classList.add('hidden');
        document.getElementById('feed').classList.add('hidden');
        document.getElementById('profilePage').classList.add('hidden');
        document.getElementById('explorePage').classList.remove('hidden');
        this.currentView = 'explore';
        
        // Show the login prompt notice if not authenticated
        const exploreNotice = document.getElementById('exploreNotice');
        if (exploreNotice) {
            exploreNotice.style.display = this.isAuthenticated ? 'none' : 'block';
        }

        // Show/hide explore post creator based on authentication
        const explorePostCreator = document.getElementById('explorePostCreator');
        if (explorePostCreator) {
            explorePostCreator.style.display = this.isAuthenticated ? 'block' : 'none';
        }

        // Initialize explore page media functionality
        this.initExploreFeatures();

        // Initialize image lightbox functionality
        this.initImageLightbox();

        // Initialize logo click to home functionality
        this.initLogoNavigation();
        
        // Load explore content
        this.loadExplorePosts();
    }

    showHome() {
        if (this.isAuthenticated) {
            this.showFeed();
        } else {
            this.showLanding();
        }
    }

    showDiscover() {
        console.log('Showing discover page');
        document.getElementById('profileForm').classList.add('hidden');
        document.getElementById('feed').classList.add('hidden');
        document.getElementById('profilePage').classList.add('hidden');
        document.getElementById('explorePage').classList.add('hidden');
        
        this.currentView = 'discover';
        
        // Show discover page via userDiscovery manager
        if (window.userDiscovery) {
            window.userDiscovery.showDiscoverPage();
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

    loadExplorePosts() {
        console.log('Loading explore posts...');
        const container = document.getElementById('explorePostsContainer');
        if (!container) return;

        container.innerHTML = '';

        // Create fake posts for explore
        const explorePosts = [
            {
                id: 1,
                author: 'Whiskers',
                authorType: 'cat',
                content: 'Found the perfect sunny spot today! ☀️ Nothing beats a good afternoon nap.',
                media: { type: 'image', src: 'https://images.unsplash.com/photo-1518791841217-8f162f1e1131?w=600&h=400&fit=crop' },
                timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
                likes: 24,
                liked: false,
                comments: [
                    { author: 'Luna', content: 'So jealous! My humans moved my favorite spot 😿' },
                    { author: 'Tiger', content: 'Looks super cozy! 🌞' }
                ]
            },
            {
                id: 2,
                author: 'Luna',
                authorType: 'cat',
                content: 'Midnight hunting expedition successful! 🌙 Found three dust bunnies under the couch.',
                media: { type: 'image', src: 'https://images.unsplash.com/photo-1571566882372-1598d88abd90?w=600&h=400&fit=crop' },
                timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000),
                likes: 18,
                liked: false,
                comments: [
                    { author: 'Shadow', content: 'You are so brave! I hide from dust bunnies 🙈' }
                ]
            },
            {
                id: 3,
                author: 'Shadow',
                authorType: 'cat',
                content: 'Treated myself to some fancy tuna today. Living my best life! 🐟',
                media: { type: 'image', src: 'https://images.unsplash.com/photo-1571566882372-1598d88abd90?w=600&h=400&fit=crop' },
                timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000),
                likes: 31,
                liked: false,
                comments: [
                    { author: 'Whiskers', content: 'Tuna is life! 🐟❤️' }
                ]
            }
        ];

        // Add click handler for login prompt
        const loginPrompts = document.querySelectorAll('.login-prompt');
        loginPrompts.forEach(prompt => {
            prompt.addEventListener('click', (e) => {
                e.preventDefault();
                this.showAuthModal('login');
            });
        });

        // Render fake posts
        explorePosts.forEach(post => {
            const postElement = this.createExplorePostElement(post);
            container.appendChild(postElement);
        });
    }

    createExplorePostElement(post) {
        const postDiv = document.createElement('div');
        postDiv.className = 'explore-post';
        postDiv.setAttribute('data-post-id', post.id);
        
        postDiv.innerHTML = `
            <div class="post-header">
                <div class="profile-pic" data-username="${post.author}">${getEmojiForType(post.authorType)}</div>
                <div class="post-info">
                    <h3 data-username="${post.author}" style="cursor: pointer;">${post.author}</h3>
                    <p>${formatTimestamp(post.timestamp)}</p>
                </div>
                <div class="post-social-actions">
                    ${this.isAuthenticated ? `
                        <button class="follow-btn" data-user-id="fake_${post.id}">Follow</button>
                        <button class="dm-btn" data-user-id="fake_${post.id}">DM</button>
                    ` : ''}
                </div>
            </div>
            <div class="post-content">
                <p>${post.content}</p>
                ${post.media ? (post.media.type === 'image' ? 
                    `<img src="${post.media.src}" class="post-media" alt="Post media">` : 
                    `<video src="${post.media.src}" class="post-media" controls></video>`) : ''}
            </div>
            <div class="post-actions">
                <button class="action-btn like-btn" data-post-id="${post.id}">
                    ${post.liked ? '❤️' : '🤍'} <span class="like-count">${post.likes}</span>
                </button>
                <button class="action-btn comment-btn" data-post-id="${post.id}">
                    💬 <span class="comment-count">${post.comments.length}</span>
                </button>
                <button class="action-btn share-btn" data-post-id="${post.id}">
                    📤 Share
                </button>
            </div>
            <div class="comments-section" id="comments-${post.id}" style="display: none;">
                <div class="comments-list">
                    ${post.comments.map(comment => `
                        <div class="comment">
                            <div class="comment-pic">🐱</div>
                            <div class="comment-content">
                                <div class="comment-author">${comment.author}</div>
                                <div class="comment-text">${comment.content}</div>
                            </div>
                        </div>
                    `).join('')}
                </div>
                ${this.isAuthenticated ? `
                    <div class="comment-form">
                        <input type="text" class="comment-input" placeholder="Write a comment..." data-post-id="${post.id}">
                        <button class="comment-btn" data-post-id="${post.id}">Post</button>
                    </div>
                ` : `
                    <div class="comment-form">
                        <div style="text-align: center; padding: 10px; color: var(--text-secondary);">
                            <span class="login-prompt">Sign in to comment</span>
                        </div>
                    </div>
                `}
            </div>
        `;
        
        // Add event listeners
        this.addPostEventListeners(postDiv, post);
        
        return postDiv;
    }

    addPostEventListeners(postDiv, post) {
        // Profile click events
        postDiv.querySelectorAll('[data-username]').forEach(element => {
            element.addEventListener('click', () => {
                if (this.isAuthenticated) {
                    this.viewProfile(post.author);
                } else {
                    this.promptLogin();
                }
            });
        });

        // Like button
        const likeBtn = postDiv.querySelector('.like-btn');
        if (likeBtn) {
            likeBtn.addEventListener('click', () => {
                if (this.isAuthenticated) {
                    this.toggleLike(post.id, likeBtn);
                } else {
                    this.promptLogin();
                }
            });
        }

        // Comment button - toggle comments section
        const commentBtn = postDiv.querySelector('.comment-btn');
        if (commentBtn) {
            commentBtn.addEventListener('click', () => {
                this.toggleCommentsSection(post.id);
            });
        }

        // Comment form submit
        const commentInput = postDiv.querySelector('.comment-input');
        const commentSubmitBtn = postDiv.querySelector('.comment-btn');
        
        if (commentInput && commentSubmitBtn) {
            commentSubmitBtn.addEventListener('click', () => {
                this.addComment(post.id, commentInput.value);
                commentInput.value = '';
            });

            commentInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.addComment(post.id, commentInput.value);
                    commentInput.value = '';
                }
            });
        }

        // Login prompts in comment section
        const loginPrompts = postDiv.querySelectorAll('.login-prompt');
        loginPrompts.forEach(prompt => {
            prompt.addEventListener('click', (e) => {
                e.preventDefault();
                this.showAuthModal('login');
            });
        });

        // Follow button
        const followBtn = postDiv.querySelector('.follow-btn');
        if (followBtn) {
            followBtn.addEventListener('click', () => {
                this.toggleFollow(followBtn);
            });
        }

        // DM button
        const dmBtn = postDiv.querySelector('.dm-btn');
        if (dmBtn) {
            dmBtn.addEventListener('click', () => {
                this.openDM(post.author);
            });
        }
    }

    toggleCommentsSection(postId) {
        const commentsSection = document.getElementById(`comments-${postId}`);
        if (commentsSection) {
            const isVisible = commentsSection.style.display !== 'none';
            commentsSection.style.display = isVisible ? 'none' : 'block';
            
            // Update comment button to show active state
            const commentBtn = document.querySelector(`[data-post-id="${postId}"].comment-btn`);
            if (commentBtn) {
                if (isVisible) {
                    commentBtn.style.background = '';
                } else {
                    commentBtn.style.background = 'var(--bg-tertiary, #f0f0f0)';
                }
            }
        }
    }

    addComment(postId, commentText) {
        if (!commentText.trim()) return;
        
        const commentsSection = document.getElementById(`comments-${postId}`);
        const commentsList = commentsSection.querySelector('.comments-list');
        
        // Add user comment
        const newComment = document.createElement('div');
        newComment.className = 'comment';
        newComment.innerHTML = `
            <div class="comment-pic">🐱</div>
            <div class="comment-content">
                <div class="comment-author">You</div>
                <div class="comment-text">${commentText}</div>
            </div>
        `;
        commentsList.appendChild(newComment);
        
        // Update comment count
        const commentCountSpan = document.querySelector(`[data-post-id="${postId}"].comment-btn .comment-count`);
        if (commentCountSpan) {
            const currentCount = parseInt(commentCountSpan.textContent);
            commentCountSpan.textContent = currentCount + 1;
        }
        
        this.showNotification('Comment posted! 💬', 'success');
        
        // Auto-generate bot response after 2 seconds
        setTimeout(() => {
            this.addBotComment(postId, commentsList);
        }, 2000);
    }

    addBotComment(postId, commentsList) {
        const botComments = [
            'Great comment! 🐾',
            'I totally agree! ✨',
            'So true! 😸',
            'Thanks for sharing! 💕',
            'Purr-fect point! 🐱'
        ];
        
        const randomComment = botComments[Math.floor(Math.random() * botComments.length)];
        
        const botComment = document.createElement('div');
        botComment.className = 'comment';
        botComment.innerHTML = `
            <div class="comment-pic">🤖</div>
            <div class="comment-content">
                <div class="comment-author">CatBot</div>
                <div class="comment-text">${randomComment}</div>
            </div>
        `;
        commentsList.appendChild(botComment);
        
        // Update comment count
        const commentCountSpan = document.querySelector(`[data-post-id="${postId}"].comment-btn .comment-count`);
        if (commentCountSpan) {
            const currentCount = parseInt(commentCountSpan.textContent);
            commentCountSpan.textContent = currentCount + 1;
        }
    }

    promptLogin() {
        this.showNotification('Please sign in to interact with posts! 🐱', 'info');
        setTimeout(() => {
            this.showAuthModal('login');
        }, 1500);
    }

    toggleLike(postId, likeBtn) {
        const likeCountSpan = likeBtn.querySelector('.like-count');
        const isLiked = likeBtn.innerHTML.includes('❤️');
        let likes = parseInt(likeCountSpan.textContent);
        
        if (isLiked) {
            likes--;
            likeBtn.innerHTML = `🤍 <span class="like-count">${likes}</span>`;
            likeBtn.classList.remove('liked');
            this.showNotification('Like removed! 💔', 'info');
        } else {
            likes++;
            likeBtn.innerHTML = `❤️ <span class="like-count">${likes}</span>`;
            likeBtn.classList.add('liked');
            this.showNotification('Liked! ❤️', 'success');
        }
    }

    toggleFollow(followBtn) {
        const isFollowing = followBtn.classList.contains('following');
        if (isFollowing) {
            followBtn.textContent = 'Follow';
            followBtn.classList.remove('following');
            this.showNotification('Unfollowed! 👋', 'info');
        } else {
            followBtn.textContent = 'Following';
            followBtn.classList.add('following');
            this.showNotification('Now following! 🎉', 'success');
        }
    }

    openDM(username) {
        const modal = document.getElementById('modal-container');
        modal.innerHTML = `
            <div class="modal-backdrop" onclick="this.parentElement.classList.add('hidden'); this.parentElement.style.display='none';"></div>
            <div class="modal-content">
                <button class="modal-close" onclick="this.parentElement.parentElement.classList.add('hidden'); this.parentElement.parentElement.style.display='none';">&times;</button>
                <div class="modal-body">
                    <h3>Message ${username}</h3>
                    <div class="dm-messages">
                        <div class="dm-message received">
                            <strong>${username}:</strong> Hi there! Thanks for following! 🐱
                        </div>
                    </div>
                    <div class="dm-form">
                        <textarea placeholder="Type your message..." id="dmText"></textarea>
                        <button class="btn btn-primary" onclick="window.onlyCatsApp.sendDM('${username}')">Send</button>
                    </div>
                </div>
            </div>
        `;
        modal.classList.remove('hidden');
        modal.style.display = 'flex';
    }

    sendDM(username) {
        const dmText = document.getElementById('dmText').value;
        if (dmText.trim()) {
            const messagesContainer = document.querySelector('.dm-messages');
            const newMessage = document.createElement('div');
            newMessage.className = 'dm-message sent';
            newMessage.innerHTML = `<strong>You:</strong> ${dmText}`;
            messagesContainer.appendChild(newMessage);
            
            document.getElementById('dmText').value = '';
            this.showNotification('Message sent! 📨', 'success');
            
            // Auto-response after 3 seconds
            setTimeout(() => {
                const response = document.createElement('div');
                response.className = 'dm-message received';
                response.innerHTML = `<strong>${username}:</strong> Thanks for your message! Meow! 🐾`;
                messagesContainer.appendChild(response);
            }, 3000);
        }
    }

    viewProfile(username) {
        if (!this.isAuthenticated) {
            this.promptLogin();
            return;
        }
        
        // Show fake profile using user discovery
        if (window.userDiscovery) {
            // Find the fake user data
            const fakeUser = fakeUsers.find(user => user.username.includes(username.toLowerCase()) || user.petName === username);
            if (fakeUser) {
                window.userDiscovery.showUserProfile(fakeUser);
            } else {
                this.showNotification(`Profile for ${username} not found`, 'info');
            }
        }
    }

    sharePost(postId) {
        if (!this.isAuthenticated) {
            this.promptLogin();
            return;
        }
        // Implementation for sharing would go here
        this.showNotification('Share feature coming soon! 📤', 'info');
    }

    showNotification(message, type = 'info') {
        const notification = document.getElementById('notification');
        if (!notification) return;
        
        notification.textContent = message;
        notification.className = `notification ${type} show`;
        
        setTimeout(() => {
            notification.classList.remove('show');
        }, 2000); // Reduced from 3000 to 2000ms (2 seconds)
    }

    initFeedFeatures() {
        // Add media button functionality
        const addMediaBtn = document.getElementById('addMediaBtn');
        const postMediaInput = document.getElementById('postMedia');
        const sharePostBtn = document.getElementById('sharePostBtn');
        const mediaPreview = document.getElementById('mediaPreview');

        if (addMediaBtn && postMediaInput) {
            addMediaBtn.addEventListener('click', () => {
                postMediaInput.click();
            });

            postMediaInput.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = (e) => {
                        const isImage = file.type.startsWith('image/');
                        mediaPreview.innerHTML = isImage ? 
                            `<img src="${e.target.result}" style="max-width: 100%; max-height: 200px; border-radius: 10px;">` :
                            `<video src="${e.target.result}" controls style="max-width: 100%; max-height: 200px; border-radius: 10px;"></video>`;
                    };
                    reader.readAsDataURL(file);
                }
            });
        }

        if (sharePostBtn) {
            sharePostBtn.addEventListener('click', () => {
                this.shareUserPost();
            });
        }
    }

    initExploreFeatures() {
        // Add media button functionality for explore page
        const exploreAddMediaBtn = document.getElementById('exploreAddMediaBtn');
        const explorePostMediaInput = document.getElementById('explorePostMedia');
        const exploreSharePostBtn = document.getElementById('exploreSharePostBtn');
        const exploreMediaPreview = document.getElementById('exploreMediaPreview');

        if (exploreAddMediaBtn && explorePostMediaInput) {
            exploreAddMediaBtn.addEventListener('click', () => {
                explorePostMediaInput.click();
            });

            explorePostMediaInput.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = (e) => {
                        const isImage = file.type.startsWith('image/');
                        exploreMediaPreview.innerHTML = isImage ? 
                            `<img src="${e.target.result}" style="max-width: 100%; max-height: 200px; border-radius: 10px;">` :
                            `<video src="${e.target.result}" controls style="max-width: 100%; max-height: 200px; border-radius: 10px;"></video>`;
                    };
                    reader.readAsDataURL(file);
                }
            });
        }

        if (exploreSharePostBtn) {
            exploreSharePostBtn.addEventListener('click', () => {
                this.shareExplorePost();
            });
        }
    }

    shareUserPost() {
        const postText = document.getElementById('postText').value;
        const mediaPreview = document.getElementById('mediaPreview');
        
        if (!postText.trim() && !mediaPreview.innerHTML) {
            this.showNotification('Please write something or add media to share!', 'info');
            return;
        }

        // Create user post element
        const postsContainer = document.getElementById('postsContainer');
        const userPost = document.createElement('div');
        userPost.className = 'post user-post';
        
        const currentUser = this.currentUser || { username: 'You', petName: 'Your Pet' };
        const postId = Date.now(); // Simple unique ID
        
        userPost.innerHTML = `
            <div class="post-header">
                <div class="profile-pic">🐱</div>
                <div class="post-info">
                    <h3>${currentUser.petName || currentUser.username}</h3>
                    <p>Just now</p>
                </div>
            </div>
            <div class="post-content">
                ${postText ? `<p>${postText}</p>` : ''}
                ${mediaPreview.innerHTML}
            </div>
            <div class="post-actions">
                <button class="action-btn like-btn" data-post-id="${postId}">
                    🤍 <span class="like-count">0</span>
                </button>
                <button class="action-btn comment-btn" data-post-id="${postId}">
                    💬 <span class="comment-count">0</span>
                </button>
                <button class="action-btn share-btn" data-post-id="${postId}">
                    📤 Share
                </button>
            </div>
            <div class="comments-section" id="comments-${postId}" style="display: none;">
                <div class="comments-list">
                    <!-- Comments will be added here -->
                </div>
                <div class="comment-form">
                    <input type="text" class="comment-input" placeholder="Write a comment..." data-post-id="${postId}">
                    <button class="comment-btn" data-post-id="${postId}">Post</button>
                </div>
            </div>
        `;

        // Insert at the beginning of posts container
        postsContainer.insertBefore(userPost, postsContainer.firstChild);

        // Add event listeners to the new post
        this.addUserPostEventListeners(userPost, postId);

        // Clear the form
        document.getElementById('postText').value = '';
        document.getElementById('postMedia').value = '';
        mediaPreview.innerHTML = '';

        this.showNotification('Post shared! 🎉', 'success');

        // Auto-generate bot likes and comments after a few seconds
        setTimeout(() => {
            this.generateBotInteraction(userPost, postId);
        }, 3000);
    }

    shareExplorePost() {
        const postText = document.getElementById('explorePostText').value;
        const mediaPreview = document.getElementById('exploreMediaPreview');
        
        if (!postText.trim() && !mediaPreview.innerHTML) {
            this.showNotification('Please write something or add media to share!', 'info');
            return;
        }

        // Create user post element for explore page
        const postsContainer = document.getElementById('explorePostsContainer');
        const userPost = document.createElement('div');
        userPost.className = 'explore-post user-post';
        
        const currentUser = this.currentUser || { username: 'You', petName: 'Your Pet' };
        const postId = Date.now(); // Simple unique ID
        
        userPost.innerHTML = `
            <div class="post-header">
                <div class="profile-pic">🐱</div>
                <div class="post-info">
                    <h3>${currentUser.petName || currentUser.username}</h3>
                    <p>Just now</p>
                </div>
            </div>
            <div class="post-content">
                ${postText ? `<p>${postText}</p>` : ''}
                ${mediaPreview.innerHTML}
            </div>
            <div class="post-actions">
                <button class="action-btn like-btn" data-post-id="${postId}">
                    🤍 <span class="like-count">0</span>
                </button>
                <button class="action-btn comment-btn" data-post-id="${postId}">
                    💬 <span class="comment-count">0</span>
                </button>
                <button class="action-btn share-btn" data-post-id="${postId}">
                    📤 Share
                </button>
            </div>
            <div class="comments-section" id="comments-${postId}" style="display: none;">
                <div class="comments-list">
                    <!-- Comments will be added here -->
                </div>
                <div class="comment-form">
                    <input type="text" class="comment-input" placeholder="Write a comment..." data-post-id="${postId}">
                    <button class="comment-btn" data-post-id="${postId}">Post</button>
                </div>
            </div>
        `;

        // Insert at the beginning of posts container
        postsContainer.insertBefore(userPost, postsContainer.firstChild);

        // Add event listeners to the new post
        this.addUserPostEventListeners(userPost, postId);

        // Clear the form
        document.getElementById('explorePostText').value = '';
        document.getElementById('explorePostMedia').value = '';
        mediaPreview.innerHTML = '';

        this.showNotification('Post shared to explore! 🌟', 'success');

        // Auto-generate bot likes and comments after a few seconds
        setTimeout(() => {
            this.generateBotInteraction(userPost, postId);
        }, 3000);
    }

    addUserPostEventListeners(postElement, postId) {
        // Like button
        const likeBtn = postElement.querySelector('.like-btn');
        if (likeBtn) {
            likeBtn.addEventListener('click', () => {
                const likeCount = likeBtn.querySelector('.like-count');
                const currentLikes = parseInt(likeCount.textContent);
                const isLiked = likeBtn.innerHTML.includes('❤️');
                
                if (isLiked) {
                    likeBtn.innerHTML = `🤍 <span class="like-count">${currentLikes - 1}</span>`;
                    likeBtn.classList.remove('liked');
                } else {
                    likeBtn.innerHTML = `❤️ <span class="like-count">${currentLikes + 1}</span>`;
                    likeBtn.classList.add('liked');
                }
            });
        }

        // Comment button
        const commentBtn = postElement.querySelector('.comment-btn');
        if (commentBtn) {
            commentBtn.addEventListener('click', () => {
                this.toggleCommentsSection(postId);
            });
        }

        // Comment form
        const commentInput = postElement.querySelector('.comment-input');
        const commentSubmitBtn = postElement.querySelector('.comment-btn');
        
        if (commentInput && commentSubmitBtn) {
            commentSubmitBtn.addEventListener('click', () => {
                this.addComment(postId, commentInput.value);
                commentInput.value = '';
            });

            commentInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.addComment(postId, commentInput.value);
                    commentInput.value = '';
                }
            });
        }
    }

    generateBotInteraction(postElement, postId) {
        // Auto-like the post
        const likeBtn = postElement.querySelector('.like-btn');
        const likeCount = likeBtn.querySelector('.like-count');
        const randomLikes = Math.floor(Math.random() * 10) + 3; // 3-12 likes
        
        likeBtn.innerHTML = `❤️ <span class="like-count">${randomLikes}</span>`;
        likeBtn.classList.add('liked');

        // Auto-generate comments
        const commentBtn = postElement.querySelector('.comment-btn');
        const commentCount = commentBtn.querySelector('.comment-count');
        
        this.showNotification(`${randomLikes} cats liked your post! 💕`, 'success');

        // Add some bot comments after a delay
        setTimeout(() => {
            this.addBotComment(postId, postElement.querySelector('.comments-list'));
            const currentCount = parseInt(commentCount.textContent);
            commentCount.textContent = currentCount + 1;
        }, 2000);
        
        setTimeout(() => {
            this.addBotComment(postId, postElement.querySelector('.comments-list'));
            const currentCount = parseInt(commentCount.textContent);
            commentCount.textContent = currentCount + 1;
        }, 5000);
    }

    viewProfile(username) {
        if (!this.isAuthenticated) {
            this.promptLogin();
            return;
        }
        
        // Show fake profile using user discovery
        if (window.userDiscovery) {
            // Find the fake user data
            const fakeUser = fakeUsers.find(user => user.username.includes(username.toLowerCase()) || user.petName === username);
            if (fakeUser) {
                window.userDiscovery.showUserProfile(fakeUser);
            } else {
                this.showNotification(`Profile for ${username} not found`, 'info');
            }
        }
    }

    sharePost(postId) {
        if (!this.isAuthenticated) {
            this.promptLogin();
            return;
        }
        // Implementation for sharing would go here
        this.showNotification('Share feature coming soon! 📤', 'info');
    }

    showNotification(message, type = 'info') {
        const notification = document.getElementById('notification');
        if (!notification) return;
        
        notification.textContent = message;
        notification.className = `notification ${type} show`;
        
        setTimeout(() => {
            notification.classList.remove('show');
        }, 2000); // Reduced from 3000 to 2000ms (2 seconds)
    }

}

// Helper functions
function getEmojiForType(type) {
    const emojis = {
        cat: '🐱',
        dog: '🐶',
        bird: '🐦',
        fish: '🐠',
        rabbit: '🐰',
        hamster: '🐹'
    };
    return emojis[type] || '🐾';
}

function formatTimestamp(timestamp) {
    const now = new Date();
    const diff = now - timestamp;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor(diff / (1000 * 60));
    
    if (hours > 0) {
        return `${hours}h ago`;
    } else if (minutes > 0) {
        return `${minutes}m ago`;
    } else {
        return 'Just now';
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.onlyCatsApp = new OnlyCatsApp();
});

// Export for use in other modules
export default OnlyCatsApp;

// Lightbox functionality
function openLightbox(imageSrc) {
    const lightbox = document.getElementById('imageLightbox');
    const lightboxImage = document.getElementById('lightboxImage');
    
    if (lightbox && lightboxImage) {
        lightboxImage.src = imageSrc;
        lightbox.classList.remove('hidden');
        document.body.style.overflow = 'hidden'; // Prevent scrolling
    }
}

function closeLightbox() {
    const lightbox = document.getElementById('imageLightbox');
    
    if (lightbox) {
        lightbox.classList.add('hidden');
        document.body.style.overflow = ''; // Restore scrolling
    }
}

// Make functions globally available
window.openLightbox = openLightbox;
window.closeLightbox = closeLightbox;

// Close lightbox on Escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeLightbox();
    }
});



// Initialize discover page when navigating to it
function showDiscoverPage() {
    // Hide all other pages
    document.querySelectorAll('.feed-container, .profile-page, .explore-page, .profile-form').forEach(page => {
        page.classList.add('hidden');
    });
    
    // Show discover page
    const discoverPage = document.getElementById('discoverPage');
    if (discoverPage) {
        discoverPage.classList.remove('hidden');
        
        // Initialize discover functionality if not already done
        if (typeof initializeDiscoverPage === 'function') {
            initializeDiscoverPage();
        }
    }
}

// Update navigation to include discover page
if (typeof window.OnlyCatsApp !== 'undefined') {
    const originalShowPage = window.OnlyCatsApp.prototype.showPage;
    window.OnlyCatsApp.prototype.showPage = function(pageId) {
        if (pageId === 'discover') {
            showDiscoverPage();
        } else {
            originalShowPage.call(this, pageId);
        }
    };
}

// Update discover button event listener
document.addEventListener('DOMContentLoaded', () => {
    const discoverBtn = document.getElementById('discoverBtn');
    if (discoverBtn) {
        discoverBtn.addEventListener('click', () => {
            showDiscoverPage();
            
            // Update active nav button
            document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
            discoverBtn.classList.add('active');
        });
    }
});
