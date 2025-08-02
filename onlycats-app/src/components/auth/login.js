// Login Component
export function createLoginForm() {
    const form = document.createElement('form');
    form.classList.add('auth-form', 'login-form');
    
    form.innerHTML = `
        <h2>Welcome Back!</h2>
        <div class="form-group">
            <label class="form-label" for="email">Email</label>
            <input type="email" id="email" class="form-input" required>
        </div>
        <div class="form-group">
            <label class="form-label" for="password">Password</label>
            <input type="password" id="password" class="form-input" required>
        </div>
        <button type="submit" class="btn btn-primary">Log In</button>
        <p class="form-footer">
            Don't have an account? <a href="#" id="switchToRegister">Sign Up</a>
        </p>
    `;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const email = form.querySelector('#email').value;
        const password = form.querySelector('#password').value;
        
        try {
            const API_BASE_URL = window.location.hostname === 'localhost' 
                ? 'http://localhost:5000/api'
                : 'https://your-railway-app.up.railway.app/api'; // Replace with your actual URL
                
            const response = await fetch(`${API_BASE_URL}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.message || 'Login failed');
            }

            // Store the token
            localStorage.setItem('token', data.token);
            
            // Trigger authentication success event
            window.dispatchEvent(new CustomEvent('authSuccess', { detail: data }));
            
            // Close the modal if it exists
            const modal = document.querySelector('.modal-container');
            if (modal) modal.classList.add('hidden');

        } catch (error) {
            console.error('Login error:', error);
            // Show error to user (you might want to add an error display element)
            alert(error.message);
        }
    });

    // Switch to register form
    form.querySelector('#switchToRegister').addEventListener('click', (e) => {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent('switchForm', { detail: 'register' }));
    });

    return form;
}
