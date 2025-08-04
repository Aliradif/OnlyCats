// Demo posts and feed functionality
let selectedMedia = null;
const demoPosts = [
    {
        id: 1,
        author: "Whiskers",
        authorId: "fake_1",
        authorType: "cat",
        content: "Just discovered the perfect sunny spot by the window! 😸",
        media: "https://images.unsplash.com/photo-1518791841217-8f162f1e1131?w=600&h=400&fit=crop",
        likes: 15,
        comments: [
            { author: "Mittens", content: "So jealous! My humans moved my favorite spot 😿" },
            { author: "Felix", content: "Looks cozy! 🌞" }
        ],
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
        liked: false
    },
    {
        id: 2,
        author: "Luna",
        authorId: "fake_2",
        authorType: "cat",
        content: "Treated myself to some fancy tuna today. Living my best life! 🐟",
        media: "https://images.unsplash.com/photo-1571566882372-1598d88abd90?w=600&h=400&fit=crop",
        likes: 23,
        comments: [
            { author: "Shadow", content: "Tuna is life! 🐟❤️" }
        ],
        timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
        liked: false
    },
    {
        id: 3,
        author: "Tiger",
        authorId: "fake_3",
        authorType: "cat",
        content: "Chased a laser pointer for 20 minutes. Still didn't catch it! 🐾",
        media: "https://images.unsplash.com/photo-1561948955-570b270e7c36?w=600&h=400&fit=crop",
        likes: 8,
        comments: [
            { author: "Luna", content: "Lasers are tricky!" }
        ],
        timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000),
        liked: false
    },
    {
        id: 4,
        author: "Shadow",
        authorId: "fake_4",
        authorType: "cat",
        content: "Observing the humans from my secret hiding spot under the couch. 👀",
        media: "https://images.unsplash.com/photo-1548247416-ec66f4900b2e?w=600&h=400&fit=crop",
        likes: 27,
        comments: [
            { author: "Tiger", content: "Master of stealth! 🥷" }
        ],
        timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000),
        liked: false
    },
    {
        id: 5,
        author: "Mittens",
        authorId: "fake_5",
        authorType: "cat",
        content: "Just got groomed and feeling fabulous! My fluff is at maximum level. ✨",
        media: "https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=600&h=400&fit=crop",
        likes: 42,
        comments: [
            { author: "Luna", content: "So fluffy! 😍" },
            { author: "Shadow", content: "Looking good!" }
        ],
        timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000),
        liked: false
    },
    {
        id: 6,
        author: "Felix",
        authorId: "fake_6",
        authorType: "cat",
        content: "Discovered a new cardboard fortress today! Ready to defend my territory. 🏰",
        media: "https://images.unsplash.com/photo-1545249390-6bdfa286032f?w=600&h=400&fit=crop",
        likes: 19,
        comments: [
            { author: "Tiger", content: "Epic castle! 🏰" }
        ],
        timestamp: new Date(Date.now() - 7 * 60 * 60 * 1000),
        liked: false
    }
];

let posts = [...demoPosts];

// Format timestamp for posts
function formatTimestamp(timestamp) {
    const now = new Date();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / 60000);
    
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
}

// Get emoji for pet type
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

// Render all posts
function renderPosts() {
    const container = document.getElementById('postsContainer');
    if (!container) return;

    container.innerHTML = '';
    posts.forEach(post => {
        const postDiv = document.createElement('div');
        postDiv.className = 'post';
        
        // Get user avatar for fake users
        let userAvatar = getEmojiForType(post.authorType);
        if (post.authorId && window.fakeUsers) {
            const fakeUser = window.fakeUsers.find(u => u.id === post.authorId);
            if (fakeUser) {
                userAvatar = `<img src="${fakeUser.avatar}" alt="${post.author}" style="width: 40px; height: 40px; border-radius: 50%; object-fit: cover;">`;
            }
        }
        
        postDiv.innerHTML = `
            <div class="post-header">
                <div class="profile-pic">${userAvatar}</div>
                <div class="post-info">
                    <h3 onclick="${post.authorId ? `userDiscovery.viewProfile('${post.authorId}')` : ''}" 
                        style="${post.authorId ? 'cursor: pointer; color: var(--accent-primary);' : ''}">${post.author}</h3>
                    <p>${formatTimestamp(post.timestamp)}</p>
                </div>
                ${post.authorId && window.followManager ? `
                    <div class="post-actions-header">
                        <button class="btn btn-sm ${window.followManager.isFollowing(post.authorId) ? 'btn-secondary' : 'btn-primary'}" 
                                onclick="window.followManager.toggleFollow('${post.authorId}', this)">
                            ${window.followManager.isFollowing(post.authorId) ? '✓ Following' : '+ Follow'}
                        </button>
                    </div>
                ` : ''}
            </div>
            <div class="post-content">
                <p>${post.content}</p>
                ${post.media ? `<img src="${post.media}" class="post-media" alt="Post media">` : ''}
            </div>
            <div class="post-actions">
                <button onclick="toggleLike(${post.id})" class="action-btn ${post.liked ? 'liked' : ''}">
                    ${post.liked ? '❤️' : '🤍'} ${post.likes}
                </button>
                <button onclick="toggleComments(${post.id})" class="action-btn">
                    💬 ${post.comments.length}
                </button>
                ${post.authorId ? `
                    <button onclick="window.dmManager?.openDM('${post.authorId}')" class="action-btn">
                        💌 Message
                    </button>
                ` : ''}
            </div>
            <div class="comments-section" id="comments-${post.id}" style="display: none;">
                <div class="comments-list">
                    ${post.comments.map(comment => `
                        <div class="comment">
                            <strong>${comment.author}:</strong> ${comment.content}
                        </div>
                    `).join('')}
                </div>
                <div class="add-comment" style="margin-top: 10px;">
                    <input type="text" placeholder="Add a comment..." 
                           onkeypress="if(event.key === 'Enter') addComment(${post.id}, this.value)">
                </div>
            </div>
        `;
        container.appendChild(postDiv);
    });
}

// Toggle like on a post
window.toggleLike = function(postId) {
    const post = posts.find(p => p.id === postId);
    if (post) {
        post.liked = !post.liked;
        post.likes += post.liked ? 1 : -1;
        renderPosts();
    }
}

// Toggle comments visibility
window.toggleComments = function(postId) {
    const commentsSection = document.getElementById(`comments-${postId}`);
    if (commentsSection) {
        commentsSection.style.display = commentsSection.style.display === 'none' ? 'block' : 'none';
    }
}

// Add a comment to a post
window.addComment = function(postId, content) {
    if (!content.trim()) return;
    
    const post = posts.find(p => p.id === postId);
    if (post) {
        post.comments.push({
            author: 'You',
            content: content.trim()
        });
        renderPosts();
        toggleComments(postId); // Show comments after adding
    }
}

// Handle media upload for posts
window.handlePostMedia = function(input) {
    console.log('Handling post media upload');
    if (input.files && input.files[0]) {
        const file = input.files[0];
        const reader = new FileReader();
        
        reader.onload = function(e) {
            selectedMedia = e.target.result;
            const preview = document.getElementById('mediaPreview');
            if (preview) {
                preview.innerHTML = `
                    <img src="${selectedMedia}" style="max-width: 100%; max-height: 200px; border-radius: 10px;">
                `;
            }
        };
        
        reader.readAsDataURL(file);
    }
}

// Create a new post
window.createPost = function() {
    const contentElement = document.getElementById('postText');
    const content = contentElement ? contentElement.value.trim() : '';
    
    if (!content && !selectedMedia) {
        return; // Don't create empty posts
    }

    const newPost = {
        id: posts.length + 1,
        author: 'You',
        authorType: 'human',
        content: content,
        media: selectedMedia,
        likes: 0,
        comments: [],
        timestamp: new Date(),
        liked: false
    };

    // Add post to the beginning of the array
    posts.unshift(newPost);
    
    // Clear form
    if (contentElement) contentElement.value = '';
    const mediaPreview = document.getElementById('mediaPreview');
    if (mediaPreview) mediaPreview.innerHTML = '';
    selectedMedia = null;

    // Show the updated posts
    renderPosts();
}

// Initialize feed when page loads
document.addEventListener('DOMContentLoaded', () => {
    // Add event listener for showFeed to render posts
    const originalShowFeed = window.showFeed;
    window.showFeed = function() {
        originalShowFeed();
        renderPosts();
    };
});
