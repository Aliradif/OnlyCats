// Dark Mode Manager
class DarkModeManager {
    constructor() {
        this.isDarkMode = false;
        this.init();
    }

    init() {
        // Check for saved preference or default to light mode
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme) {
            this.isDarkMode = savedTheme === 'dark';
        } else {
            // Check system preference
            this.isDarkMode = window.matchMedia('(prefers-color-scheme: dark)').matches;
        }

        this.applyTheme();
        this.createToggleButton();
        
        // Listen for system theme changes
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
            if (!localStorage.getItem('theme')) {
                this.isDarkMode = e.matches;
                this.applyTheme();
                this.updateToggleButton();
            }
        });
    }

    createToggleButton() {
        const toggleButton = document.createElement('button');
        toggleButton.className = 'dark-mode-toggle';
        toggleButton.innerHTML = `
            <span class="icon">${this.isDarkMode ? '☀️' : '🌙'}</span>
            <span>${this.isDarkMode ? 'Light' : 'Dark'}</span>
        `;
        toggleButton.onclick = () => this.toggleTheme();
        
        document.body.appendChild(toggleButton);
        this.toggleButton = toggleButton;
    }

    updateToggleButton() {
        if (this.toggleButton) {
            this.toggleButton.innerHTML = `
                <span class="icon">${this.isDarkMode ? '☀️' : '🌙'}</span>
                <span>${this.isDarkMode ? 'Light' : 'Dark'}</span>
            `;
        }
    }

    toggleTheme() {
        this.isDarkMode = !this.isDarkMode;
        this.applyTheme();
        this.updateToggleButton();
        this.savePreference();
        
        // Show notification
        this.showNotification(`Switched to ${this.isDarkMode ? 'dark' : 'light'} mode`, 'info');
    }

    applyTheme() {
        if (this.isDarkMode) {
            document.documentElement.setAttribute('data-theme', 'dark');
        } else {
            document.documentElement.removeAttribute('data-theme');
        }
    }

    savePreference() {
        localStorage.setItem('theme', this.isDarkMode ? 'dark' : 'light');
    }

    showNotification(message, type = 'info') {
        const notification = document.getElementById('notification');
        if (notification) {
            notification.textContent = message;
            notification.className = `notification ${type} show`;
            
            setTimeout(() => {
                notification.classList.remove('show');
            }, 2000);
        }
    }

    // Method to get current theme
    getCurrentTheme() {
        return this.isDarkMode ? 'dark' : 'light';
    }
}

// Initialize dark mode manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.darkModeManager = new DarkModeManager();
});

// Make it available globally
window.DarkModeManager = DarkModeManager;
