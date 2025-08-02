export function setupNavigation() {
    const nav = document.querySelector('.main-nav');
    
    // Handle search
    const searchInput = nav.querySelector('.search-bar input');
    searchInput.addEventListener('input', debounce(handleSearch, 300));
    
    // Handle mobile menu
    const menuButton = document.createElement('button');
    menuButton.classList.add('menu-button');
    menuButton.innerHTML = '<i class="fas fa-bars"></i>';
    menuButton.addEventListener('click', toggleMobileMenu);
    
    nav.querySelector('.nav-right').prepend(menuButton);
}

// Search handler
async function handleSearch(e) {
    const query = e.target.value.trim();
    if (!query) return;
    
    try {
        const response = await fetch(`http://localhost:5000/api/search?q=${encodeURIComponent(query)}`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        });
        
        if (!response.ok) throw new Error('Search failed');
        
        const results = await response.json();
        
        // Show search results dropdown
        showSearchResults(results);
    } catch (error) {
        console.error('Search error:', error);
    }
}

// Show search results
function showSearchResults(results) {
    let dropdown = document.querySelector('.search-results');
    if (!dropdown) {
        dropdown = document.createElement('div');
        dropdown.classList.add('search-results');
        document.querySelector('.search-bar').appendChild(dropdown);
    }
    
    dropdown.innerHTML = results.length ? results.map(result => `
        <a href="${getResultUrl(result)}" class="search-result-item">
            <img src="${result.avatar || '/images/default-avatar.png'}" alt="${result.name}">
            <div class="result-info">
                <strong>${result.name}</strong>
                <span>${result.type}</span>
            </div>
        </a>
    `).join('') : '<div class="no-results">No results found</div>';
}

// Helper function to get URL for search result
function getResultUrl(result) {
    switch (result.type) {
        case 'pet':
            return `/pet/${result.id}`;
        case 'user':
            return `/user/${result.id}`;
        default:
            return '#';
    }
}

// Toggle mobile menu
function toggleMobileMenu() {
    const nav = document.querySelector('.main-nav');
    nav.classList.toggle('mobile-menu-open');
}

// Debounce helper
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}
