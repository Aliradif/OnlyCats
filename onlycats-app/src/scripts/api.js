// API Configuration - automatically detects environment
const API_BASE_URL = window.location.hostname === 'localhost' 
    ? 'http://localhost:5000/api'  // Development
    : `${window.location.protocol}//${window.location.host}/api`;  // Production - uses same domain

// Authentication
async function login(email, password) {
    try {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message);
        localStorage.setItem('token', data.token);
        return data;
    } catch (error) {
        throw error;
    }
}

// Pet Profile
async function createPetProfile(profileData) {
    try {
        const formData = new FormData();
        
        // Add all profile fields to FormData
        Object.keys(profileData).forEach(key => {
            if (key !== 'photo') {
                formData.append(key, profileData[key]);
            }
        });
        
        // Add photo if exists
        if (profileData.photo) {
            formData.append('photo', profileData.photo);
        }

        const response = await fetch(`${API_BASE_URL}/pets`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify(profileData)  // Changed to JSON since we're not handling files yet
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.message);
        return data;
    } catch (error) {
        throw error;
    }
}

async function getPetProfile(petId) {
    try {
        const token = localStorage.getItem('token');
        if (!token) {
            throw new Error('No authentication token found');
        }

        const response = await fetch(`${API_BASE_URL}/pets/${petId}`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Accept': 'application/json'
            }
        });

        // Try to parse the response even if it's not ok, to get error details
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.message || `Server error: ${response.status}`);
            }
            return data;
        } else {
            const text = await response.text();
            throw new Error(`Unexpected response format: ${text.substring(0, 100)}`);
        }
    } catch (error) {
        // Add response information to the error if it exists
        if (error.response) {
            error.message = `Server error (${error.response.status}): ${error.message}`;
        }
        throw error;
    }
}

// Posts
async function createPost(postData) {
    try {
        // First get the user's pet
        const petsResponse = await fetch(`${API_BASE_URL}/pets`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`,
                'Accept': 'application/json'
            }
        });
        const pets = await petsResponse.json();
        if (!pets || !pets.length) {
            throw new Error('No pet found. Create a pet profile first.');
        }

        const response = await fetch(`${API_BASE_URL}/posts`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify({
                pet: pets[0]._id,  // Use the first pet
                content: postData.text,
                mediaUrl: postData.media
            })
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.message);
        return data;
    } catch (error) {
        throw error;
    }
}

async function getFeedPosts(page = 1, limit = 10) {
    try {
        const response = await fetch(`${API_BASE_URL}/posts?page=${page}&limit=${limit}`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`,
                'Accept': 'application/json'
            }
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message);
        return data;
    } catch (error) {
        throw error;
    }
}

// Export all functions
export {
    login,
    createPetProfile,
    getPetProfile,
    createPost,
    getFeedPosts
};
