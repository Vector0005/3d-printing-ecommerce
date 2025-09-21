async function testAdminAuth() {
  try {
    console.log('Testing admin authentication...');
    
    // Test login
    const loginResponse = await fetch('http://localhost:5000/api/users/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: 'admin@example.com',
        password: 'admin123'
      })
    });
    
    const loginData = await loginResponse.json();
    console.log('Login response:', loginData);
    
    if (loginResponse.ok && loginData.data && loginData.data.token) {
      const token = loginData.data.token;
      console.log('Token received:', token.substring(0, 50) + '...');
      
      // Test profile endpoint
      const profileResponse = await fetch('http://localhost:5000/api/users/profile', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      const profileData = await profileResponse.json();
      console.log('Profile response:', profileData);
      
      // Test product creation
      const productData = {
        name: 'Test Product',
        description: 'Test Description',
        price: 29.99,
        categoryId: 1,
        stockQuantity: 10,
        material: 'PLA',
        printTime: 120,
        difficulty: 'BEGINNER'
      };
      
      const productResponse = await axios.post('http://localhost:3001/api/products', productData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      console.log('Product creation response:', productResponse.data);
      
    } else {
      console.log('Login failed:', loginResponse.data);
    }
    
  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
  }
}

testAdminAuth();