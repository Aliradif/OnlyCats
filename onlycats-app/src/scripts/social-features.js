// Follow functionality
class FollowManager {
    constructor() {
        this.followingUsers = new Set();
        this.init();
    }

    init() {
        // Initialize follow status for fake users
        this.loadFollowStatus();
    }

    async loadFollowStatus() {
        // For fake users, we'll simulate follow status
        const token = localStorage.getItem('token');
        if (!token) return;

        // In a real app, you'd fetch from API
        // For demo, we'll use localStorage
        const savedFollowing = localStorage.getItem('followingUsers');
        if (savedFollowing) {
            this.followingUsers = new Set(JSON.parse(savedFollowing));
        }
    }

    async followUser(userId) {
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                this.showNotification('Please log in to follow users', 'error');
                return false;
            }

            // For fake users, simulate the follow action
            if (userId.startsWith('fake_')) {
                this.followingUsers.add(userId);
                this.saveFollowStatus();
                this.showNotification('Successfully followed user!', 'success');
                return true;
            }

            // For real users, make API call
            const response = await fetch(`${API_CONFIG.BASE_URL}/follow/${userId}`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.message || 'Failed to follow user');
            }

            this.followingUsers.add(userId);
            this.showNotification('Successfully followed user!', 'success');
            return true;
        } catch (error) {
            console.error('Follow error:', error);
            this.showNotification(error.message, 'error');
            return false;
        }
    }

    async unfollowUser(userId) {
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                this.showNotification('Please log in to unfollow users', 'error');
                return false;
            }

            // For fake users, simulate the unfollow action
            if (userId.startsWith('fake_')) {
                this.followingUsers.delete(userId);
                this.saveFollowStatus();
                this.showNotification('Successfully unfollowed user', 'info');
                return true;
            }

            // For real users, make API call
            const response = await fetch(`${API_CONFIG.BASE_URL}/unfollow/${userId}`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.message || 'Failed to unfollow user');
            }

            this.followingUsers.delete(userId);
            this.showNotification('Successfully unfollowed user', 'info');
            return true;
        } catch (error) {
            console.error('Unfollow error:', error);
            this.showNotification(error.message, 'error');
            return false;
        }
    }

    isFollowing(userId) {
        return this.followingUsers.has(userId);
    }

    saveFollowStatus() {
        localStorage.setItem('followingUsers', JSON.stringify([...this.followingUsers]));
    }

    showNotification(message, type = 'info') {
        const notification = document.getElementById('notification');
        if (notification) {
            notification.textContent = message;
            notification.className = `notification ${type} show`;
            
            setTimeout(() => {
                notification.classList.remove('show');
            }, 3000);
        }
    }

    renderFollowButton(userId, container) {
        const isFollowing = this.isFollowing(userId);
        const button = document.createElement('button');
        button.className = `btn ${isFollowing ? 'btn-secondary' : 'btn-primary'} follow-btn`;
        button.innerHTML = isFollowing ? '✓ Following' : '+ Follow';
        button.onclick = () => this.toggleFollow(userId, button);
        
        if (container) {
            container.appendChild(button);
        }
        
        return button;
    }

    async toggleFollow(userId, button) {
        const isFollowing = this.isFollowing(userId);
        
        // Optimistic UI update
        button.disabled = true;
        button.innerHTML = isFollowing ? 'Unfollowing...' : 'Following...';

        let success;
        if (isFollowing) {
            success = await this.unfollowUser(userId);
        } else {
            success = await this.followUser(userId);
        }

        // Update button state
        button.disabled = false;
        if (success) {
            const newIsFollowing = this.isFollowing(userId);
            button.className = `btn ${newIsFollowing ? 'btn-secondary' : 'btn-primary'} follow-btn`;
            button.innerHTML = newIsFollowing ? '✓ Following' : '+ Follow';
        } else {
            // Revert on failure
            button.className = `btn ${isFollowing ? 'btn-secondary' : 'btn-primary'} follow-btn`;
            button.innerHTML = isFollowing ? '✓ Following' : '+ Follow';
        }
    }
}

// DM functionality
class DMManager {
    constructor() {
        this.conversations = new Map();
        this.currentConversation = null;
        this.init();
    }

    init() {
        this.loadConversations();
        this.createDMModal();
    }

    loadConversations() {
        // For demo purposes, load from localStorage
        const saved = localStorage.getItem('dmConversations');
        if (saved) {
            const data = JSON.parse(saved);
            this.conversations = new Map(Object.entries(data));
        }
    }

    saveConversations() {
        const data = Object.fromEntries(this.conversations);
        localStorage.setItem('dmConversations', JSON.stringify(data));
    }

    createDMModal() {
        const modalHTML = `
            <div id="dm-modal" class="modal-container hidden">
                <div class="modal-backdrop" onclick="dmManager.closeDM()"></div>
                <div class="modal-content dm-modal">
                    <div class="modal-header">
                        <h3 id="dm-title">Direct Messages</h3>
                        <button class="modal-close" onclick="dmManager.closeDM()">&times;</button>
                    </div>
                    <div class="dm-body">
                        <div class="dm-sidebar">
                            <div class="conversation-list" id="conversation-list">
                                <!-- Conversations will be listed here -->
                            </div>
                        </div>
                        <div class="dm-main">
                            <div class="messages-container" id="messages-container">
                                <div class="no-conversation">
                                    <p>Select a conversation to start messaging</p>
                                </div>
                            </div>
                            <div class="message-input-container hidden" id="message-input-container">
                                <div class="message-input">
                                    <input type="text" id="message-input" placeholder="Type a message..." 
                                           onkeypress="if(event.key === 'Enter') dmManager.sendMessage()">
                                    <button onclick="dmManager.sendMessage()" class="btn btn-primary">Send</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', modalHTML);
    }

    openDM(userId = null) {
        const modal = document.getElementById('dm-modal');
        if (!modal) return;

        // Check if user is logged in
        const token = localStorage.getItem('token');
        if (!token) {
            this.showNotification('Please log in to send messages', 'error');
            return;
        }

        modal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';

        this.refreshConversationList();

        if (userId) {
            this.openConversation(userId);
        }
    }

    closeDM() {
        const modal = document.getElementById('dm-modal');
        if (modal) {
            modal.classList.add('hidden');
            document.body.style.overflow = '';
        }
        this.currentConversation = null;
    }

    openConversation(userId) {
        this.currentConversation = userId;
        
        // Get user info
        const user = this.getUserInfo(userId);
        if (!user) return;

        // Update title
        document.getElementById('dm-title').textContent = `Chat with ${user.petName || user.username}`;

        // Show message input
        document.getElementById('message-input-container').classList.remove('hidden');

        // Load messages
        this.loadMessages(userId);
    }

    getUserInfo(userId) {
        // First check fake users
        if (window.fakeUsers) {
            const fakeUser = window.fakeUsers.find(u => u.id === userId);
            if (fakeUser) return fakeUser;
        }

        // For real users, you'd fetch from API or local storage
        return { id: userId, username: `User ${userId}`, petName: `Pet ${userId}` };
    }

    loadMessages(userId) {
        const container = document.getElementById('messages-container');
        const messages = this.conversations.get(userId) || [];

        if (messages.length === 0) {
            container.innerHTML = `
                <div class="no-messages">
                    <p>No messages yet. Start the conversation!</p>
                </div>
            `;
        } else {
            container.innerHTML = messages.map(msg => `
                <div class="message ${msg.sender === 'me' ? 'message-sent' : 'message-received'}">
                    <div class="message-content">${msg.content}</div>
                    <div class="message-time">${this.formatTime(msg.timestamp)}</div>
                </div>
            `).join('');

            // Scroll to bottom
            container.scrollTop = container.scrollHeight;
        }
    }

    sendMessage() {
        const input = document.getElementById('message-input');
        const content = input.value.trim();
        
        if (!content || !this.currentConversation) return;

        const message = {
            sender: 'me',
            content: content,
            timestamp: new Date()
        };

        // Add to conversation
        if (!this.conversations.has(this.currentConversation)) {
            this.conversations.set(this.currentConversation, []);
        }
        
        this.conversations.get(this.currentConversation).push(message);
        this.saveConversations();

        // Clear input
        input.value = '';

        // Refresh display
        this.loadMessages(this.currentConversation);
        this.refreshConversationList();

        // Simulate response for fake users
        if (this.currentConversation.startsWith('fake_')) {
            setTimeout(() => this.simulateResponse(), 1000 + Math.random() * 2000);
        }
    }

    simulateResponse() {
        if (!this.currentConversation) return;

        const responses = [
            "Meow! Thanks for the message! 🐱",
            "Purr... I'm a bit busy napping right now",
            "That sounds pawsome! 😸",
            "I'm having a great day! How about you?",
            "Did someone say treats? 🐟",
            "I love making new friends! 💕"
        ];

        const response = {
            sender: 'them',
            content: responses[Math.floor(Math.random() * responses.length)],
            timestamp: new Date()
        };

        this.conversations.get(this.currentConversation).push(response);
        this.saveConversations();

        // Refresh display if still in this conversation
        if (this.currentConversation) {
            this.loadMessages(this.currentConversation);
            this.refreshConversationList();
        }
    }

    refreshConversationList() {
        const container = document.getElementById('conversation-list');
        if (!container) return;

        const conversationEntries = Array.from(this.conversations.entries()).map(([userId, messages]) => {
            const user = this.getUserInfo(userId);
            const lastMessage = messages[messages.length - 1];
            
            return {
                userId,
                user,
                lastMessage,
                timestamp: lastMessage ? lastMessage.timestamp : new Date(0)
            };
        }).sort((a, b) => b.timestamp - a.timestamp);

        container.innerHTML = conversationEntries.map(entry => `
            <div class="conversation-item ${entry.userId === this.currentConversation ? 'active' : ''}" 
                 onclick="dmManager.openConversation('${entry.userId}')">
                <div class="conversation-avatar">
                    <img src="${entry.user.avatar || 'https://via.placeholder.com/40'}" alt="Avatar">
                </div>
                <div class="conversation-info">
                    <div class="conversation-name">${entry.user.petName || entry.user.username}</div>
                    <div class="conversation-last">${entry.lastMessage ? entry.lastMessage.content.substring(0, 30) + '...' : 'No messages'}</div>
                </div>
                <div class="conversation-time">
                    ${entry.lastMessage ? this.formatTime(entry.lastMessage.timestamp) : ''}
                </div>
            </div>
        `).join('');
    }

    formatTime(timestamp) {
        const date = new Date(timestamp);
        const now = new Date();
        const diff = now - date;
        
        if (diff < 60000) return 'now';
        if (diff < 3600000) return `${Math.floor(diff / 60000)}m`;
        if (diff < 86400000) return `${Math.floor(diff / 3600000)}h`;
        return date.toLocaleDateString();
    }

    renderDMButton(userId, container) {
        const button = document.createElement('button');
        button.className = 'btn btn-secondary dm-btn';
        button.innerHTML = '💬 Message';
        button.onclick = () => this.openDM(userId);
        
        if (container) {
            container.appendChild(button);
        }
        
        return button;
    }

    showNotification(message, type = 'info') {
        const notification = document.getElementById('notification');
        if (notification) {
            notification.textContent = message;
            notification.className = `notification ${type} show`;
            
            setTimeout(() => {
                notification.classList.remove('show');
            }, 3000);
        }
    }
}

// Initialize managers
const followManager = new FollowManager();
const dmManager = new DMManager();

// Make globally available
window.followManager = followManager;
window.dmManager = dmManager;
