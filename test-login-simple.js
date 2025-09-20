// Simple test to check login endpoint
const API_BASE = 'http://localhost:5000';

async function testLogin() {
  try {
    console.log('Testing login endpoint...');
    
    const response = await fetch(`${API_BASE}/api/users/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'admin@example.com',
        password: 'admin123'
      })
    });
    
    console.log('Response status:', response.status);
    console.log('Response headers:', Object.fromEntries(response.headers.entries()));
    
    const data = await response.json();
    console.log('Response data:', JSON.stringify(data, null, 2));
    
    if (data.success) {
      console.log('✅ Login successful!');
      console.log('Token:', data.data?.token?.substring(0, 20) + '...');
    } else {
      console.log('❌ Login failed:', data.error || data.message);
    }
    
  } catch (error) {
    console.error('❌ Request failed:', error.message);
  }
}

testLogin();