// User Discovery and Profile Display
class UserDiscovery {
    constructor() {
        this.currentUser = null;
        this.init();
    }

    init() {
        this.loadCurrentUser();
        this.createDiscoveryPage();
    }

    loadCurrentUser() {
        const userData = localStorage.getItem('user');
        if (userData) {
            this.currentUser = JSON.parse(userData);
        }
    }

    createDiscoveryPage() {
        // Add discover button to navigation if it doesn't exist
        this.addDiscoverNavigation();
    }

    addDiscoverNavigation() {
        const navMenu = document.querySelector('.nav-menu');
        if (navMenu && !document.getElementById('discoverBtn')) {
            const discoverBtn = document.createElement('button');
            discoverBtn.className = 'nav-btn';
            discoverBtn.id = 'discoverBtn';
            discoverBtn.textContent = 'Discover';
            discoverBtn.onclick = () => this.showDiscoverPage();
            navMenu.appendChild(discoverBtn);
        }
    }

    showDiscoverPage() {
        // Hide other sections
        document.getElementById('profileForm').classList.add('hidden');
        document.getElementById('feed').classList.add('hidden');
        document.getElementById('profilePage').classList.add('hidden');
        
        // Show or create discover page
        let discoverPage = document.getElementById('discoverPage');
        if (!discoverPage) {
            discoverPage = this.createDiscoverPageHTML();
            document.querySelector('.app-container').appendChild(discoverPage);
        }
        
        discoverPage.classList.remove('hidden');
        this.loadUsers();
        
        // Update navigation
        document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
        document.getElementById('discoverBtn').classList.add('active');
    }

    createDiscoverPageHTML() {
        const page = document.createElement('div');
        page.id = 'discoverPage';
        page.className = 'discover-page hidden';
        page.innerHTML = `
            <div class="discover-header">
                <h2>🌟 Discover Amazing Pets</h2>
                <p>Meet new friends and connect with the OnlyCats community!</p>
                <div class="discover-filters">
                    <button class="filter-btn active" onclick="userDiscovery.filterUsers('all')">All</button>
                    <button class="filter-btn" onclick="userDiscovery.filterUsers('cat')">Cats</button>
                    <button class="filter-btn" onclick="userDiscovery.filterUsers('dog')">Dogs</button>
                    <button class="filter-btn" onclick="userDiscovery.filterUsers('other')">Others</button>
                </div>
            </div>
            <div class="users-grid" id="usersGrid">
                <!-- User cards will be rendered here -->
            </div>
        `;
        return page;
    }

    async loadUsers() {
        const usersGrid = document.getElementById('usersGrid');
        if (!usersGrid) return;

        // Load fake users
        const users = window.fakeUsers || [];
        
        // Clear grid
        usersGrid.innerHTML = '';
        
        if (users.length === 0) {
            usersGrid.innerHTML = `
                <div class="no-users">
                    <p>No users found. Check back later!</p>
                </div>
            `;
            return;
        }

        // Render user cards
        users.forEach(user => {
            const userCard = this.createUserCard(user);
            usersGrid.appendChild(userCard);
        });
    }

    createUserCard(user) {
        const card = document.createElement('div');
        card.className = 'user-card';
        card.setAttribute('data-pet-type', user.petType);
        
        card.innerHTML = `
            <div class="user-card-header">
                <div class="user-card-avatar">
                    <img src="${user.avatar}" alt="${user.petName}" onerror="this.src='https://via.placeholder.com/60'">
                </div>
                <div class="user-card-info">
                    <h3>${user.petName}</h3>
                    <p>@${user.username}</p>
                    <p>${user.breed} • ${user.age} years old</p>
                </div>
            </div>
            <div class="user-card-bio">
                ${user.bio}
            </div>
            <div class="user-card-stats">
                <div class="user-card-stat">
                    <div class="user-card-stat-number">${user.posts?.length || 0}</div>
                    <div class="user-card-stat-label">Posts</div>
                </div>
                <div class="user-card-stat">
                    <div class="user-card-stat-number">${user.followers}</div>
                    <div class="user-card-stat-label">Followers</div>
                </div>
                <div class="user-card-stat">
                    <div class="user-card-stat-number">${user.following}</div>
                    <div class="user-card-stat-label">Following</div>
                </div>
            </div>
            <div class="user-card-actions" id="actions-${user.id}">
                <button class="btn btn-secondary view-profile-btn" onclick="userDiscovery.viewProfile('${user.id}')">
                    👀 View Profile
                </button>
            </div>
        `;

        // Add follow and DM buttons if user is logged in
        if (this.currentUser) {
            const actionsContainer = card.querySelector(`#actions-${user.id}`);
            
            // Add follow button
            const followBtn = window.followManager?.renderFollowButton(user.id);
            if (followBtn) {
                actionsContainer.appendChild(followBtn);
            }
            
            // Add DM button
            const dmBtn = window.dmManager?.renderDMButton(user.id);
            if (dmBtn) {
                actionsContainer.appendChild(dmBtn);
            }
        }

        return card;
    }

    filterUsers(type) {
        // Update filter buttons
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        event.target.classList.add('active');

        // Filter user cards
        const userCards = document.querySelectorAll('.user-card');
        userCards.forEach(card => {
            const petType = card.getAttribute('data-pet-type');
            if (type === 'all' || petType === type) {
                card.style.display = 'block';
            } else {
                card.style.display = 'none';
            }
        });
    }

    viewProfile(userId) {
        const user = window.fakeUsers?.find(u => u.id === userId);
        if (!user) return;

        // Create and show user profile modal
        this.showUserProfileModal(user);
    }

    showUserProfileModal(user) {
        // Remove existing modal if any
        const existingModal = document.getElementById('user-profile-modal');
        if (existingModal) {
            existingModal.remove();
        }

        const modal = document.createElement('div');
        modal.id = 'user-profile-modal';
        modal.className = 'modal-container';
        modal.innerHTML = `
            <div class="modal-backdrop" onclick="this.parentElement.remove()"></div>
            <div class="modal-content user-profile-modal">
                <div class="modal-header">
                    <h3>${user.petName}'s Profile</h3>
                    <button class="modal-close" onclick="this.closest('.modal-container').remove()">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="user-profile-header">
                        <div class="user-profile-avatar">
                            <img src="${user.avatar}" alt="${user.petName}" onerror="this.src='https://via.placeholder.com/100'">
                        </div>
                        <div class="user-profile-info">
                            <h2>${user.petName}</h2>
                            <p>@${user.username}</p>
                            <p>${user.breed} • ${user.age} years old • ${user.status}</p>
                        </div>
                        <div class="profile-social-buttons" id="profile-actions-${user.id}">
                        </div>
                    </div>
                    <div class="user-profile-bio">
                        <h4>About ${user.petName}</h4>
                        <p>${user.bio}</p>
                    </div>
                    <div class="user-profile-stats">
                        <div class="stat">
                            <div class="stat-number">${user.posts?.length || 0}</div>
                            <div class="stat-label">Posts</div>
                        </div>
                        <div class="stat">
                            <div class="stat-number">${user.followers}</div>
                            <div class="stat-label">Followers</div>
                        </div>
                        <div class="stat">
                            <div class="stat-number">${user.following}</div>
                            <div class="stat-label">Following</div>
                        </div>
                    </div>
                    <div class="user-profile-posts">
                        <h4>Recent Posts</h4>
                        <div class="posts-preview" id="posts-${user.id}">
                        </div>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        // Add social buttons if user is logged in
        if (this.currentUser) {
            const actionsContainer = modal.querySelector(`#profile-actions-${user.id}`);
            
            // Add follow button
            const followBtn = window.followManager?.renderFollowButton(user.id);
            if (followBtn) {
                actionsContainer.appendChild(followBtn);
            }
            
            // Add DM button
            const dmBtn = window.dmManager?.renderDMButton(user.id);
            if (dmBtn) {
                actionsContainer.appendChild(dmBtn);
            }
        }

        // Load user's posts
        this.loadUserPosts(user);
    }

    loadUserPosts(user) {
        const postsContainer = document.getElementById(`posts-${user.id}`);
        if (!postsContainer || !user.posts) return;

        if (user.posts.length === 0) {
            postsContainer.innerHTML = '<p>No posts yet.</p>';
            return;
        }

        postsContainer.innerHTML = user.posts.map(post => `
            <div class="post-preview" onclick="userDiscovery.showPostDetail('${post.id}', '${user.id}')">
                ${post.image ? `<img src="${post.image}" alt="Post image">` : ''}
                <div class="post-preview-content">
                    <p>${post.content}</p>
                    <div class="post-preview-stats">
                        <span>❤️ ${post.likes}</span>
                        <span>💬 ${post.comments?.length || 0}</span>
                    </div>
                </div>
            </div>
        `).join('');
    }

    showPostDetail(postId, userId) {
        const user = window.fakeUsers?.find(u => u.id === userId);
        const post = user?.posts?.find(p => p.id === postId);
        
        if (!post) return;

        // Create post detail modal (similar to existing post structure)
        alert(`Post: ${post.content}\n\nLikes: ${post.likes}\nComments: ${post.comments?.length || 0}`);
        // You could create a more detailed modal here
    }
}

// Initialize user discovery
const userDiscovery = new UserDiscovery();
window.userDiscovery = userDiscovery;
