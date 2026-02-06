const axios = require('axios');

async function testVietQR() {
  try {
    console.log('Logging in...');
    
    // Login to get real token
    const loginResponse = await axios.post('http://localhost:3001/api/auth/login', {
      username: 'admin',
      password: 'Admin@123'
    });
    
    console.log('Login response:', loginResponse.data);
    const token = loginResponse.data.accessToken || loginResponse.data.access_token || loginResponse.data.token;
    console.log('Login successful, token:', token ? token.substring(0, 50) + '...' : 'No token');
    
    // Test current balance
    console.log('\nTesting current balance...');
    const balanceResponse = await axios.get('http://localhost:3001/api/payments/current-balance', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    console.log('Balance Response:', balanceResponse.data);
    
    // Test balance history
    console.log('\nTesting balance history...');
    const historyResponse = await axios.get('http://localhost:3001/api/payments/balance-history', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    console.log('History Response:', JSON.stringify(historyResponse.data, null, 2));
    
  } catch (error) {
    console.error('Error testing VietQR:', error.response?.data || error.message);
  }
}

testVietQR();
