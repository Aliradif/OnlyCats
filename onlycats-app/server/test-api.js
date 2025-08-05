const axios = require('axios');

const API_BASE = 'http://localhost:5000/api';

async function testAPI() {
    console.log('🧪 Testing OnlyCats API...\n');

    // Test 1: Health Check
    try {
        console.log('1. Testing health endpoint...');
        const health = await axios.get(`${API_BASE}/health`);
        console.log('✅ Health check passed:', health.data);
    } catch (error) {
        console.log('❌ Health check failed:', error.message);
        return;
    }

    // Test 2: Registration
    try {
        console.log('\n2. Testing user registration...');
        const registration = await axios.post(`${API_BASE}/auth/register`, {
            username: 'testuser',
            email: 'test@onlycats.com',
            password: 'testpassword123'
        });
        console.log('✅ Registration successful');
        
        const token = registration.data.token;

        // Test 3: Login
        console.log('\n3. Testing user login...');
        const login = await axios.post(`${API_BASE}/auth/login`, {
            email: 'test@onlycats.com',
            password: 'testpassword123'
        });
        console.log('✅ Login successful');

        // Test 4: Create Pet Profile
        console.log('\n4. Testing pet profile creation...');
        const petProfile = await axios.post(`${API_BASE}/pets`, {
            name: 'Whiskers',
            type: 'cat',
            breed: 'Persian',
            age: 3
        }, {
            headers: { Authorization: `Bearer ${token}` }
        });
        console.log('✅ Pet profile created');

        console.log('\n🎉 All tests passed! OnlyCats API is working correctly.');

    } catch (error) {
        console.log('❌ Test failed:', error.response?.data?.message || error.message);
    }
}

// Run tests if this file is executed directly
if (require.main === module) {
    testAPI();
}

module.exports = testAPI;
