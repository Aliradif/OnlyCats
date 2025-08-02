// Auth Modal Component
import { createLoginForm } from './login.js';
import { createRegisterForm } from './register.js';

export function createAuthModal() {
    const modal = document.createElement('div');
    modal.classList.add('modal');
    
    let currentForm = 'login';
    
    function switchForm(formType) {
        currentForm = formType;
        render();
    }

    function render() {
        modal.innerHTML = `
            <div class="modal-header">
                <h2 class="modal-title">${currentForm === 'login' ? 'Welcome Back!' : 'Create Account'}</h2>
                <button class="modal-close" aria-label="Close">×</button>
            </div>
            <div class="modal-body">
                ${currentForm === 'login' ? createLoginForm().outerHTML : createRegisterForm().outerHTML}
            </div>
        `;

        // Add event listeners
        modal.querySelector('.modal-close').addEventListener('click', () => {
            document.querySelector('.modal-container').classList.add('hidden');
        });

        // Re-attach form functionality
        const form = modal.querySelector('form');
        if (currentForm === 'login') {
            createLoginForm().getEventListeners().forEach(listener => {
                form.addEventListener(listener.event, listener.handler);
            });
        } else {
            createRegisterForm().getEventListeners().forEach(listener => {
                form.addEventListener(listener.event, listener.handler);
            });
        }
    }

    // Listen for form switch events
    window.addEventListener('switchForm', (e) => switchForm(e.detail));

    // Initial render
    render();

    return modal;
}

// Show auth modal
export function showAuthModal(initialForm = 'login') {
    const modalContainer = document.getElementById('modalContainer');
    modalContainer.innerHTML = ''; // Clear any existing content
    modalContainer.appendChild(createAuthModal(initialForm));
    modalContainer.classList.remove('hidden');
}
