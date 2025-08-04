// Fake users data for discovery page
const fakeUsers = [
    {
        id: 'user1',
        username: 'CatLover123',
        petName: 'Whiskers',
        petType: 'cat',
        petBreed: 'Persian',
        petAge: 3,
        bio: 'Whiskers loves to nap in sunny spots and chase laser pointers! 🐱',
        avatar: '🐱',
        location: 'New York',
        followers: 156,
        following: 89,
        posts: 23,
        verified: true
    },
    {
        id: 'user2',
        username: 'DoggoParent',
        petName: 'Buddy',
        petType: 'dog',
        petBreed: 'Golden Retriever',
        petAge: 5,
        bio: 'Buddy is the friendliest pup you\'ll ever meet! Always ready for adventures 🐕',
        avatar: '🐕',
        location: 'California',
        followers: 234,
        following: 167,
        posts: 45,
        verified: false
    },
    {
        id: 'user3',
        username: 'FelineFriend',
        petName: 'Luna',
        petType: 'cat',
        petBreed: 'Maine Coon',
        petAge: 2,
        bio: 'Luna is a majestic Maine Coon who rules the house with elegance 👑',
        avatar: '🐈',
        location: 'Texas',
        followers: 89,
        following: 112,
        posts: 18,
        verified: true
    },
    {
        id: 'user4',
        username: 'BirdWatcher',
        petName: 'Charlie',
        petType: 'bird',
        petBreed: 'Cockatiel',
        petAge: 4,
        bio: 'Charlie loves to sing and learn new songs! 🎵 Such a talented little bird',
        avatar: '🦜',
        location: 'Florida',
        followers: 67,
        following: 45,
        posts: 12,
        verified: false
    },
    {
        id: 'user5',
        username: 'BunnyMom',
        petName: 'Snowball',
        petType: 'rabbit',
        petBreed: 'Holland Lop',
        petAge: 1,
        bio: 'Snowball is the cutest little bunny who loves carrots and hopping around! 🥕',
        avatar: '🐰',
        location: 'Oregon',
        followers: 123,
        following: 78,
        posts: 31,
        verified: false
    },
    {
        id: 'user6',
        username: 'PuppyLove',
        petName: 'Max',
        petType: 'dog',
        petBreed: 'Labrador',
        petAge: 1,
        bio: 'Max is a playful puppy who brings joy to everyone he meets! 🎾',
        avatar: '🐶',
        location: 'Colorado',
        followers: 198,
        following: 134,
        posts: 28,
        verified: true
    },
    {
        id: 'user7',
        username: 'HamsterHaven',
        petName: 'Peanut',
        petType: 'hamster',
        petBreed: 'Syrian Hamster',
        petAge: 2,
        bio: 'Peanut loves running on his wheel and stuffing his cheeks with treats! 🥜',
        avatar: '🐹',
        location: 'Illinois',
        followers: 43,
        following: 67,
        posts: 15,
        verified: false
    },
    {
        id: 'user8',
        username: 'KittyQueen',
        petName: 'Princess',
        petType: 'cat',
        petBreed: 'Siamese',
        petAge: 6,
        bio: 'Princess is a regal Siamese who demands the finest things in life 💎',
        avatar: '😺',
        location: 'Nevada',
        followers: 312,
        following: 201,
        posts: 67,
        verified: true
    },
    {
        id: 'user9',
        username: 'AdventurePup',
        petName: 'Rocky',
        petType: 'dog',
        petBreed: 'German Shepherd',
        petAge: 4,
        bio: 'Rocky loves hiking and outdoor adventures! Always ready for the next trail 🏔️',
        avatar: '🐕‍🦺',
        location: 'Montana',
        followers: 156,
        following: 89,
        posts: 42,
        verified: false
    },
    {
        id: 'user10',
        username: 'TabbyTales',
        petName: 'Oliver',
        petType: 'cat',
        petBreed: 'Tabby',
        petAge: 3,
        bio: 'Oliver is a curious tabby who loves exploring and making new friends! 🕵️',
        avatar: '🐈‍⬛',
        location: 'Washington',
        followers: 87,
        following: 124,
        posts: 19,
        verified: false
    }
];

// Search functionality
function searchUsers(query, petTypeFilter = '') {
    const lowercaseQuery = query.toLowerCase();
    
    return fakeUsers.filter(user => {
        const matchesQuery = !query || 
            user.username.toLowerCase().includes(lowercaseQuery) ||
            user.petName.toLowerCase().includes(lowercaseQuery) ||
            user.petBreed.toLowerCase().includes(lowercaseQuery) ||
            user.bio.toLowerCase().includes(lowercaseQuery) ||
            user.location.toLowerCase().includes(lowercaseQuery);
        
        const matchesPetType = !petTypeFilter || user.petType === petTypeFilter;
        
        return matchesQuery && matchesPetType;
    });
}

// Render users grid
function renderUsersGrid(users = fakeUsers) {
    const usersGrid = document.getElementById('usersGrid');
    if (!usersGrid) return;
    
    if (users.length === 0) {
        usersGrid.innerHTML = `
            <div class="no-results">
                <p>🔍 No users found matching your criteria.</p>
                <p>Try adjusting your search or filters!</p>
            </div>
        `;
        return;
    }
    
    usersGrid.innerHTML = users.map(user => `
        <div class="user-card" data-user-id="${user.id}">
            <div class="user-avatar">${user.avatar}</div>
            <div class="user-info">
                <div class="user-header">
                    <h3 class="username">
                        ${user.username}
                        ${user.verified ? '<span class="verified-badge">✓</span>' : ''}
                    </h3>
                    <span class="pet-type-badge">${user.petType}</span>
                </div>
                <p class="pet-name">Pet: ${user.petName} (${user.petBreed})</p>
                <p class="pet-age">Age: ${user.petAge} years</p>
                <p class="location">📍 ${user.location}</p>
                <p class="bio">${user.bio}</p>
                <div class="user-stats">
                    <span><strong>${user.followers}</strong> followers</span>
                    <span><strong>${user.posts}</strong> posts</span>
                </div>
                <div class="user-actions">
                    <button class="btn btn-primary follow-btn" onclick="followUser('${user.id}')">
                        Follow
                    </button>
                    <button class="btn btn-secondary view-profile-btn" onclick="viewUserProfile('${user.id}')">
                        View Profile
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

// User interaction functions
function followUser(userId) {
    const user = fakeUsers.find(u => u.id === userId);
    if (user) {
        user.followers += 1;
        showNotification(`Now following ${user.username}! 🎉`);
        
        // Update the followers count in the UI
        const userCard = document.querySelector(`[data-user-id="${userId}"]`);
        if (userCard) {
            const followersSpan = userCard.querySelector('.user-stats span:first-child');
            followersSpan.innerHTML = `<strong>${user.followers}</strong> followers`;
            
            // Change button text
            const followBtn = userCard.querySelector('.follow-btn');
            followBtn.textContent = 'Following';
            followBtn.classList.remove('btn-primary');
            followBtn.classList.add('btn-success');
            followBtn.onclick = () => unfollowUser(userId);
        }
    }
}

function unfollowUser(userId) {
    const user = fakeUsers.find(u => u.id === userId);
    if (user) {
        user.followers = Math.max(0, user.followers - 1);
        showNotification(`Unfollowed ${user.username}`);
        
        // Update the followers count in the UI
        const userCard = document.querySelector(`[data-user-id="${userId}"]`);
        if (userCard) {
            const followersSpan = userCard.querySelector('.user-stats span:first-child');
            followersSpan.innerHTML = `<strong>${user.followers}</strong> followers`;
            
            // Change button text
            const followBtn = userCard.querySelector('.follow-btn');
            followBtn.textContent = 'Follow';
            followBtn.classList.remove('btn-success');
            followBtn.classList.add('btn-primary');
            followBtn.onclick = () => followUser(userId);
        }
    }
}

function viewUserProfile(userId) {
    const user = fakeUsers.find(u => u.id === userId);
    if (user) {
        showNotification(`Viewing ${user.username}'s profile! (Profile page coming soon)`);
    }
}

// Initialize discover page functionality
function initializeDiscoverPage() {
    const searchInput = document.getElementById('userSearchInput');
    const searchBtn = document.getElementById('searchBtn');
    const petTypeFilter = document.getElementById('petTypeFilter');
    
    if (searchInput && searchBtn && petTypeFilter) {
        // Search button click
        searchBtn.addEventListener('click', performSearch);
        
        // Enter key in search input
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                performSearch();
            }
        });
        
        // Filter change
        petTypeFilter.addEventListener('change', performSearch);
        
        // Real-time search as user types (debounced)
        let searchTimeout;
        searchInput.addEventListener('input', () => {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(performSearch, 300);
        });
    }
    
    // Initial render
    renderUsersGrid();
}

function performSearch() {
    const searchInput = document.getElementById('userSearchInput');
    const petTypeFilter = document.getElementById('petTypeFilter');
    
    if (searchInput && petTypeFilter) {
        const query = searchInput.value.trim();
        const petType = petTypeFilter.value;
        
        const filteredUsers = searchUsers(query, petType);
        renderUsersGrid(filteredUsers);
    }
}

// Export for use in other scripts
if (typeof window !== 'undefined') {
    window.fakeUsers = fakeUsers;
    window.searchUsers = searchUsers;
    window.renderUsersGrid = renderUsersGrid;
    window.followUser = followUser;
    window.unfollowUser = unfollowUser;
    window.viewUserProfile = viewUserProfile;
    window.initializeDiscoverPage = initializeDiscoverPage;
}
