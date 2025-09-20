// Debug script to test product creation with proper admin credentials

async function debugProductCreation() {
  try {
    console.log('🔍 Debugging product creation...');
    
    // Login with correct admin credentials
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
    
    if (!loginResponse.ok || !loginData.token) {
      console.log('❌ Admin login failed:', loginData.error || 'Unknown error');
      return;
    }
    
    console.log('✅ Admin login successful');
    
    // Test product creation with exact form data
    const productData = {
      name: 'Debug Test Product',
      description: 'This is a debug test product to identify validation issues.',
      price: 29.99,
      categoryId: 1,
      material: 'PLA',
      printTime: '2 hours',
      difficulty: 'EASY',
      stockQuantity: 10
    };
    
    console.log('Sending product data:', JSON.stringify(productData, null, 2));
    
    const createResponse = await fetch('http://localhost:5000/api/products', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${loginData.token}`
      },
      body: JSON.stringify(productData)
    });
    
    console.log('Response status:', createResponse.status);
    console.log('Response headers:', Object.fromEntries(createResponse.headers.entries()));
    
    const createData = await createResponse.json();
    console.log('Response data:', JSON.stringify(createData, null, 2));
    
    if (createResponse.ok) {
      console.log('✅ Product created successfully!');
    } else {
      console.log('❌ Product creation failed!');
      console.log('Detailed error:', createData);
    }
    
  } catch (error) {
    console.error('❌ Debug test failed with error:', error.message);
    console.error('Stack:', error.stack);
  }
}

debugProductCreation();