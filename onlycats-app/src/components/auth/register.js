// Register Component
export function createRegisterForm() {
    const form = document.createElement('form');
    form.classList.add('auth-form', 'register-form');
    
    form.innerHTML = `
        <h2>Create an Account</h2>
        <div class="form-group">
            <label class="form-label" for="username">Username</label>
            <input type="text" id="username" class="form-input" required>
        </div>
        <div class="form-group">
            <label class="form-label" for="email">Email</label>
            <input type="email" id="email" class="form-input" required>
        </div>
        <div class="form-group">
            <label class="form-label" for="password">Password</label>
            <input type="password" id="password" class="form-input" required>
        </div>
        <div class="form-group">
            <label class="form-label" for="confirmPassword">Confirm Password</label>
            <input type="password" id="confirmPassword" class="form-input" required>
        </div>
        <button type="submit" class="btn btn-primary">Sign Up</button>
        <p class="form-footer">
            Already have an account? <a href="#" id="switchToLogin">Log In</a>
        </p>
    `;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const username = form.querySelector('#username').value;
        const email = form.querySelector('#email').value;
        const password = form.querySelector('#password').value;
        const confirmPassword = form.querySelector('#confirmPassword').value;
        
        // Basic validation
        if (password !== confirmPassword) {
            alert('Passwords do not match');
            return;
        }

        try {
            const API_BASE_URL = window.location.hostname === 'localhost' 
                ? 'http://localhost:5000/api'
                : 'https://your-railway-app.up.railway.app/api'; // Replace with your actual URL
                
            const response = await fetch(`${API_BASE_URL}/auth/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ username, email, password })
            });

            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.message || 'Registration failed');
            }

            // Auto login after successful registration
            const loginResponse = await fetch(`${API_BASE_URL}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, password })
            });

            const loginData = await loginResponse.json();
            
            if (!loginResponse.ok) {
                throw new Error('Registration successful but login failed');
            }

            // Store the token
            localStorage.setItem('token', loginData.token);
            
            // Trigger authentication success event
            window.dispatchEvent(new CustomEvent('authSuccess', { detail: loginData }));
            
            // Close the modal if it exists
            const modal = document.querySelector('.modal-container');
            if (modal) modal.classList.add('hidden');

        } catch (error) {
            console.error('Registration error:', error);
            alert(error.message);
        }
    });

    // Switch to login form
    form.querySelector('#switchToLogin').addEventListener('click', (e) => {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent('switchForm', { detail: 'login' }));
    });

    return form;
}
