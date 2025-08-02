// Basic Navigation Functions
console.log('Navigation script loaded');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, showing landing page');
    showLanding();
});

// Navigation Functions
function hideAllSections() {
    console.log('Hiding all sections');
    document.getElementById('landing').style.display = 'none';
    document.getElementById('app').style.display = 'none';
    document.getElementById('profileForm').classList.add('hidden');
    document.getElementById('feed').classList.add('hidden');
    document.getElementById('profilePage').classList.add('hidden');
}

// Make functions available globally
window.showLanding = function() {
    console.log('Showing landing page');
    hideAllSections();
    document.getElementById('landing').style.display = 'flex';
};

window.showProfileForm = function() {
    console.log('Showing profile form');
    hideAllSections();
    document.getElementById('app').style.display = 'block';
    document.getElementById('profileForm').classList.remove('hidden');
};

window.showFeed = function() {
    console.log('Showing feed');
    hideAllSections();
    document.getElementById('app').style.display = 'block';
    document.getElementById('feed').classList.remove('hidden');
};

window.showProfile = function() {
    console.log('Showing profile');
    hideAllSections();
    document.getElementById('app').style.display = 'block';
    document.getElementById('profilePage').classList.remove('hidden');
};
