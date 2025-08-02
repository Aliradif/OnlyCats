import { showAuthModal } from '../components/auth/modal.js';
import { setupNavigation } from '../components/navigation.js';
import { setupRouter } from './router.js';

// App State
let currentUser = null;
let posts = [];

// Initialize the application
async function initializeApp() {
    // Setup navigation
    setupNavigation();
    
    // Setup router
    setupRouter();
    
    // Check authentication status
    const token = localStorage.getItem('token');
    if (!token) {
        // Update UI for logged out state
        document.getElementById('navAuthSection').innerHTML = `
            <button class="btn btn-secondary" onclick="window.dispatchEvent(new CustomEvent('showAuth', { detail: 'login' }))">Log In</button>
            <button class="btn btn-primary" onclick="window.dispatchEvent(new CustomEvent('showAuth', { detail: 'register' }))">Sign Up</button>
        `;
    } else {
        try {
            // Verify token and get user data
            const response = await fetch('http://localhost:5000/api/auth/verify', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            
            if (!response.ok) {
                throw new Error('Token verification failed');
            }
            
            const userData = await response.json();
            currentUser = userData;
            
            // Update UI for logged in state
            document.getElementById('navAuthSection').innerHTML = `
                <a href="/profile" class="nav-link">
                    <img src="${userData.avatar || '/images/default-avatar.png'}" alt="Profile" class="avatar-small">
                </a>
                <button class="btn btn-secondary" onclick="handleLogout()">Log Out</button>
            `;

            // Load initial posts
            loadPosts();
        } catch (error) {
            console.error('Auth verification failed:', error);
            localStorage.removeItem('token');
            // Redirect to login
            window.dispatchEvent(new CustomEvent('showAuth', { detail: 'login' }));
        }
    }
}

// Initialize posts
posts = [...samplePosts];

// Navigation Functions
function showLanding() {
    document.getElementById('landing').style.display = 'flex';
    document.getElementById('app').style.display = 'none';
}

function showProfileForm() {
    document.getElementById('landing').style.display = 'none';
    document.getElementById('app').style.display = 'block';
    hideAllSections();
    document.getElementById('profileForm').classList.remove('hidden');
    updateNavButtons('profile');
}

function showFeed() {
    document.getElementById('landing').style.display = 'none';
    document.getElementById('app').style.display = 'block';
    hideAllSections();
    document.getElementById('feed').classList.remove('hidden');
    updateNavButtons('feed');
    renderPosts();
}

function showProfile() {
    if (!currentUser) {
        showNotification('Please create a profile first!');
        showProfileForm();
        return;
    }
    document.getElementById('landing').style.display = 'none';
    document.getElementById('app').style.display = 'block';
    hideAllSections();
    document.getElementById('profilePage').classList.remove('hidden');
    updateNavButtons('profile');
    updateProfileDisplay();
}

function hideAllSections() {
    document.getElementById('profileForm').classList.add('hidden');
    document.getElementById('feed').classList.add('hidden');
    document.getElementById('profilePage').classList.add('hidden');
}

function updateNavButtons(active) {
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    // Add active class based on current section
}

// Profile Form Handling
document.getElementById('petProfileForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const formData = new FormData(this);
    currentUser = {
        name: formData.get('petName'),
        email: formData.get('petEmail'),
        age: formData.get('petAge'),
        type: formData.get('petType'),
        breed: formData.get('petBreed'),
        status: formData.get('petStatus'),
        bio: formData.get('petBio'),
        photo: null // Will be handled separately
    };
    
    showNotification('Profile created successfully! 🎉');
    setTimeout(() => showFeed(), 1500);
});

function handlePhotoUpload(input) {
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            document.getElementById('uploadText').innerHTML = '✅ Photo uploaded!';
            if (currentUser) {
                currentUser.photo = e.target.result;
            }
        };
        reader.readAsDataURL(input.files[0]);
    }
}

// Post Creation
let selectedMedia = null;

function handlePostMedia(input) {
    if (input.files && input.files[0]) {
        const file = input.files[0];
        const reader = new FileReader();
        reader.onload = function(e) {
            selectedMedia = {
                type: file.type.startsWith('image/') ? 'image' : 'video',
                src: e.target.result
            };
            
            const preview = document.getElementById('mediaPreview');
            if (selectedMedia.type === 'image') {
                preview.innerHTML = `<img src="${selectedMedia.src}" style="max-width: 100%; max-height: 200px; border-radius: 10px;">`;
            } else {
                preview.innerHTML = `<video src="${selectedMedia.src}" style="max-width: 100%; max-height: 200px; border-radius: 10px;" controls></video>`;
            }
        };
        reader.readAsDataURL(file);
    }
}

function createPost() {
    const content = document.getElementById('postText').value.trim();
    if (!content && !selectedMedia) {
        showNotification('Please add some content to your post!');
        return;
    }

    const newPost = {
        id: postIdCounter++,
        author: currentUser ? currentUser.name : 'Anonymous Pet',
        authorType: currentUser ? currentUser.type : 'cat',
        content: content,
        media: selectedMedia,
        likes: 0,
        comments: [],
        timestamp: new Date(),
        liked: false
    };

    posts.unshift(newPost);
    document.getElementById('postText').value = '';
    document.getElementById('mediaPreview').innerHTML = '';
    selectedMedia = null;
    
    renderPosts();
    showNotification('Post shared! 📱');
}

// Post Rendering
function renderPosts() {
    const container = document.getElementById('postsContainer');
    container.innerHTML = '';

    posts.forEach(post => {
        const postElement = createPostElement(post);
        container.appendChild(postElement);
    });
}

function createPostElement(post) {
    const postDiv = document.createElement('div');
    postDiv.className = 'post';
    postDiv.innerHTML = `
        <div class="post-header">
            <div class="profile-pic">${getEmojiForType(post.authorType)}</div>
            <div class="post-info">
                <h3>${post.author}</h3>
                <p>${formatTimestamp(post.timestamp)}</p>
            </div>
        </div>
        <div class="post-content">
            <p>${post.content}</p>
            ${post.media ? (post.media.type === 'image' ? 
                `<img src="${post.media.src}" class="post-media" alt="Post media">` : 
                `<video src="${post.media.src}" class="post-media" controls></video>`) : ''}
        </div>
        <div class="post-actions">
            <button class="action-btn ${post.liked ? 'liked' : ''}" onclick="toggleLike(${post.id})">
                ${post.liked ? '❤️' : '🤍'} ${post.likes}
            </button>
            <button class="action-btn" onclick="toggleComments(${post.id})">
                💬 ${post.comments.length}
            </button>
            <button class="action-btn">
                📤 Share
            </button>
        </div>
        <div class="comments-section" id="comments-${post.id}" style="display: none;">
            <div class="comments-list">
                ${post.comments.map(comment => `
                    <div class="comment">
                        <div class="comment-pic">${getEmojiForType('cat')}</div>
                        <div class="comment-content">
                            <div class="comment-author">${comment.author}</div>
                            <div>${comment.content}</div>
                        </div>
                    </div>
                `).join('')}
            </div>
            <div style="display: flex; gap: 10px; margin-top: 15px;">
                <input type="text" placeholder="Add a comment..." style="flex: 1; padding: 10px; border: 1px solid #ddd; border-radius: 20px;" onkeypress="handleCommentKeypress(event, ${post.id}, this)">
                <button onclick="addComment(${post.id})" class="btn btn-primary" style="border-radius: 20px;">Post</button>
            </div>
        </div>
    `;
    return postDiv;
}

function getEmojiForType(type) {
    const emojis = {
        cat: '🐱',
        dog: '🐶',
        bird: '🐦',
        rabbit: '🐰',
        hamster: '🐹',
        other: '🐾'
    };
    return emojis[type] || '🐾';
}

function formatTimestamp(timestamp) {
    const now = new Date();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
}

// Post Interactions
function toggleLike(postId) {
    const post = posts.find(p => p.id === postId);
    if (post) {
        post.liked = !post.liked;
        post.likes += post.liked ? 1 : -1;
        renderPosts();
        
        if (post.liked) {
            showNotification('Liked! ❤️');
        }
    }
}

function toggleComments(postId) {
    const commentsSection = document.getElementById(`comments-${postId}`);
    if (commentsSection.style.display === 'none') {
        commentsSection.style.display = 'block';
        commentsSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } else {
        commentsSection.style.display = 'none';
    }
}

function addComment(postId) {
    const post = posts.find(p => p.id === postId);
    const commentsSection = document.getElementById(`comments-${postId}`);
    const input = commentsSection.querySelector('input');
    const content = input.value.trim();
    
    if (content && post) {
        const newComment = {
            author: currentUser ? currentUser.name : 'Anonymous Pet',
            content: content
        };
        post.comments.push(newComment);
        input.value = '';
        renderPosts();
        showNotification('Comment added! 💬');
        
        // Re-open comments section
        setTimeout(() => {
            document.getElementById(`comments-${postId}`).style.display = 'block';
        }, 100);
    }
}

function handleCommentKeypress(event, postId, input) {
    if (event.key === 'Enter') {
        addComment(postId);
    }
}

// Profile Display
function updateProfileDisplay() {
    if (currentUser) {
        document.getElementById('profileName').textContent = currentUser.name;
        document.getElementById('profileBio').textContent = currentUser.bio || 'No bio yet';
        document.getElementById('profileEmail').textContent = currentUser.email || 'Not set';
        document.getElementById('profileAge').textContent = currentUser.age ? `${currentUser.age} years old` : 'Unknown';
        document.getElementById('profileType').textContent = currentUser.type || 'Not specified';
        document.getElementById('profileBreed').textContent = currentUser.breed || 'Mixed';
        document.getElementById('profileStatus').textContent = currentUser.status || 'Single';
        document.getElementById('profileAvatar').textContent = getEmojiForType(currentUser.type);
    }
}

// Notifications
function showNotification(message) {
    const notification = document.getElementById('notification');
    notification.textContent = message;
    notification.classList.add('show');
    
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    // Add some interactive animations
    addInteractiveAnimations();
    
    // Start with landing page
    showLanding();
});

function addInteractiveAnimations() {
    // Add hover effects to buttons
    document.addEventListener('mouseover', function(e) {
        if (e.target.classList.contains('btn-primary')) {
            e.target.style.transform = 'translateY(-2px)';
        }
    });
    
    document.addEventListener('mouseout', function(e) {
        if (e.target.classList.contains('btn-primary')) {
            e.target.style.transform = 'translateY(0)';
        }
    });

    // Add click animations
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('action-btn') || e.target.classList.contains('btn')) {
            e.target.style.transform = 'scale(0.95)';
            setTimeout(() => {
                e.target.style.transform = 'scale(1)';
            }, 150);
        }
    });

    // Add floating animation to feature cards
    const featureCards = document.querySelectorAll('.feature-card');
    featureCards.forEach((card, index) => {
        card.style.animationDelay = `${index * 0.2}s`;
        card.style.animation = 'fadeInUp 1s ease-out both';
    });

    // Add parallax effect to landing page
    window.addEventListener('scroll', function() {
        const scrolled = window.pageYOffset;
        const rate = scrolled * -0.5;
        const logo = document.querySelector('.logo');
        if (logo) {
            logo.style.transform = `translateY(${rate}px)`;
        }
    });

    // Add typing effect to hero text
    const heroText = document.querySelector('.hero-text h1');
    if (heroText) {
        const text = heroText.textContent;
        heroText.textContent = '';
        let i = 0;
        const typeWriter = () => {
            if (i < text.length) {
                heroText.textContent += text.charAt(i);
                i++;
                setTimeout(typeWriter, 100);
            }
        };
        setTimeout(typeWriter, 1000);
    }
}

// Add some sample interactions for demo
function addSampleInteractions() {
    // Simulate some likes and comments over time
    setInterval(() => {
        if (posts.length > 0 && Math.random() > 0.7) {
            const randomPost = posts[Math.floor(Math.random() * posts.length)];
            if (!randomPost.liked && Math.random() > 0.5) {
                randomPost.likes += Math.floor(Math.random() * 3) + 1;
            }
            
            // Occasionally add a random comment
            if (Math.random() > 0.8) {
                const randomComments = [
                    "So cute! 😍",
                    "Adorable! 🥰",
                    "What a beauty! ✨",
                    "Love this! ❤️",
                    "Too precious! 🐾"
                ];
                const randomPets = ["Fluffy", "Mittens", "Shadow", "Luna", "Whiskers", "Felix"];
                
                randomPost.comments.push({
                    author: randomPets[Math.floor(Math.random() * randomPets.length)],
                    content: randomComments[Math.floor(Math.random() * randomComments.length)]
                });
            }
            
            // Update display if on feed page
            if (!document.getElementById('feed').classList.contains('hidden')) {
                renderPosts();
            }
        }
    }, 10000); // Every 10 seconds
}

// Start sample interactions after a delay
setTimeout(addSampleInteractions, 5000);

// Add some Easter eggs
let clickCount = 0;
document.addEventListener('click', function(e) {
    if (e.target.classList.contains('logo') || e.target.closest('.logo')) {
        clickCount++;
        if (clickCount === 5) {
            showNotification('🎉 You found the secret! You really love cats! 🐱');
            clickCount = 0;
        }
    }
});

// Add keyboard shortcuts
document.addEventListener('keydown', function(e) {
    if (e.ctrlKey || e.metaKey) {
        switch(e.key) {
            case '1':
                e.preventDefault();
                showFeed();
                break;
            case '2':
                e.preventDefault();
                showProfile();
                break;
            case '3':
                e.preventDefault();
                showLanding();
                break;
        }
    }
});

// Add smooth scrolling
document.documentElement.style.scrollBehavior = 'smooth';

// Add loading states
function showLoading(element) {
    element.innerHTML = '<div class="loading"><div class="spinner"></div></div>';
}

// Progressive enhancement
if ('serviceWorker' in navigator) {
    // Could register service worker for offline functionality
}

// Add responsive image loading
function optimizeImages() {
    const images = document.querySelectorAll('img');
    images.forEach(img => {
        img.style.transition = 'opacity 0.3s ease';
        img.addEventListener('load', function() {
            this.style.opacity = '1';
        });
    });
}

// Call optimizations
setTimeout(optimizeImages, 1000);