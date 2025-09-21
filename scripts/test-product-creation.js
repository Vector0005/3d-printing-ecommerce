// Test product creation API

async function testProductCreation() {
  try {
    console.log('Testing product creation API...');
    
    // First, login to get a fresh token
    const loginResponse = await fetch('http://localhost:5000/api/users/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'bit@gmail.com',
        password: 'admin123'
      })
    });
    
    const loginData = await loginResponse.json();
    console.log('Login response:', loginData);
    
    if (!loginData.token) {
      throw new Error('Failed to get token from login');
    }
    
    const token = loginData.token;
    console.log('Using token:', token.substring(0, 50) + '...');
    
    // Test product creation
    const productData = {
      name: 'Test Product from API',
      description: 'This is a test product created via API',
      price: 29.99,
      categoryId: 1,
      material: 'PLA',
      printTime: '2 hours',
      difficulty: 'EASY',
      stockQuantity: 10
    };
    
    console.log('Creating product with data:', JSON.stringify(productData, null, 2));
    
    const productResponse = await fetch('http://localhost:5000/api/products', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(productData)
    });
    
    console.log('Product creation response status:', productResponse.status);
    console.log('Product creation response headers:', Object.fromEntries(productResponse.headers.entries()));
    
    const productResult = await productResponse.json();
    console.log('Product creation response:', JSON.stringify(productResult, null, 2));
    
    if (productResponse.ok) {
      console.log('\n✅ Product created successfully!');
      console.log('Product ID:', productResult.id);
      console.log('Product Name:', productResult.name);
    } else {
      console.log('\n❌ Product creation failed!');
      console.log('Error:', productResult.error || productResult.message);
    }
    
  } catch (error) {
    console.error('\n❌ Test failed with error:', error.message);
    console.error('Stack:', error.stack);
  }
}

testProductCreation();