import { createPetProfile, getPetProfile } from './api.js';

let currentPhotoFile = null;

// Handle photo upload preview
function handlePhotoUpload(input) {
    const file = input.files[0];
    if (!file) return;

    currentPhotoFile = file;
    const reader = new FileReader();
    
    reader.onload = function(e) {
        const uploadText = document.getElementById('uploadText');
        uploadText.innerHTML = `
            <img src="${e.target.result}" alt="Preview" style="max-width: 100%; max-height: 200px; border-radius: 10px;">
        `;
    };
    
    reader.readAsDataURL(file);
}

// Handle profile form submission
async function handleProfileSubmit(event) {
    event.preventDefault();
    
    try {
        const formData = {
            name: document.getElementById('petName').value,
            email: document.getElementById('petEmail').value,
            age: document.getElementById('petAge').value,
            type: document.getElementById('petType').value,
            breed: document.getElementById('petBreed').value,
            status: document.getElementById('petStatus').value,
            bio: document.getElementById('petBio').value,
            photo: currentPhotoFile
        };

        const response = await createPetProfile(formData);
        
        // Show success notification
        showNotification('Profile created successfully!', 'success');
        
        // Update profile page with new data
        updateProfilePage(response);
        
        // Switch to profile view
        showProfile();
        
    } catch (error) {
        showNotification(error.message || 'Failed to create profile', 'error');
    }
}

// Update profile page with pet data
async function updateProfilePage(petData) {
    document.getElementById('profileName').textContent = petData.name;
    document.getElementById('profileBio').textContent = petData.bio || 'No bio yet';
    document.getElementById('profileEmail').textContent = petData.email || 'Not set';
    document.getElementById('profileAge').textContent = petData.age || 'Unknown';
    document.getElementById('profileType').textContent = petData.type || 'Not specified';
    document.getElementById('profileBreed').textContent = petData.breed || 'Mixed';
    document.getElementById('profileStatus').textContent = petData.status || 'Single';
    
    if (petData.photoUrl) {
        document.getElementById('profileAvatar').innerHTML = `
            <img src="${petData.photoUrl}" alt="${petData.name}" style="width: 100%; height: 100%; object-fit: cover; border-radius: 50%;">
        `;
    }
}

// Show notification
function showNotification(message, type = 'info') {
    const notification = document.getElementById('notification');
    notification.textContent = message;
    notification.className = `notification ${type}`;
    notification.style.display = 'block';
    
    setTimeout(() => {
        notification.style.display = 'none';
    }, 3000);
}

// Export functions
export {
    handlePhotoUpload,
    handleProfileSubmit,
    updateProfilePage
};
