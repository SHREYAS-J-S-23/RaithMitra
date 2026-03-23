const axios = require('axios');

const API_URL = 'http://localhost:3001/api/auth';

const testLogin = async () => {
  try {
    console.log('Testing Login...');
    const response = await axios.post(`${API_URL}/login`, {
      phone: '9876543210',
      password: 'password123'
    });
    console.log('✅ Login Successful!');
    console.log('Token:', response.data.data.token ? 'Received' : 'Missing');
    console.log('User:', response.data.data.farmer.name);
  } catch (error) {
    console.error('❌ Login Failed:', error.response ? error.response.data : error.message);
  }
};

const testRegister = async () => {
  try {
    console.log('\nTesting Registration...');
    const phone = '9999999999';
    // Try to login first to see if user exists, if so, skip register
    try {
        await axios.post(`${API_URL}/login`, { phone, password: 'password123' });
        console.log('Test user already exists, skipping registration.');
        return;
    } catch (e) {
        // User doesn't exist, proceed
    }

    const response = await axios.post(`${API_URL}/register`, {
      name: 'Test Farmer',
      phone: phone,
      password: 'password123',
      village: 'Test Village'
    });
    console.log('✅ Registration Successful!');
    console.log('User:', response.data.data.farmer.name);
  } catch (error) {
    console.error('❌ Registration Failed:', error.response ? error.response.data : error.message);
  }
};

const runTests = async () => {
    await testRegister();
    await testLogin();
};

runTests();