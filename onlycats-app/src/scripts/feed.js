// Demo posts and feed functionality
let selectedMedia = null;
const demoPosts = [
    {
        id: 1,
        author: "Whiskers",
        authorType: "cat",
        content: "Just discovered the perfect sunny spot by the window! 😸",
        media: null,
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
        authorType: "cat",
        content: "Treated myself to some fancy tuna today. Living my best life! 🐟",
        media: null,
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
        authorType: "cat",
        content: "Chased a laser pointer for 20 minutes. Still didn't catch it! 🐾",
        media: null,
        likes: 8,
        comments: [
            { author: "Luna", content: "Lasers are tricky!" }
        ],
        timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000),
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
                ${post.media ? `<img src="${post.media}" class="post-media" alt="Post media">` : ''}
            </div>
            <div class="post-actions">
                <button onclick="toggleLike(${post.id})" class="action-btn ${post.liked ? 'liked' : ''}">
                    ${post.liked ? '❤️' : '🤍'} ${post.likes}
                </button>
                <button onclick="toggleComments(${post.id})" class="action-btn">
                    💬 ${post.comments.length}
                </button>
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
