// Test frontend form submission with exact same data structure

async function testFrontendFormSubmission() {
  try {
    console.log('Testing frontend form submission with exact form data structure...');
    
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
    
    // Test with exact frontend form data structure
    const frontendFormData = {
      name: 'Frontend Test Product',
      description: 'This is a test product from frontend form structure',
      price: 25.99,  // This should be a number
      categoryId: 1,  // This should be a number
      material: 'PLA',
      printTime: '3 hours',
      difficulty: 'MEDIUM',
      stockQuantity: 5  // This should be a number
    };
    
    console.log('Creating product with frontend form data:', JSON.stringify(frontendFormData, null, 2));
    
    const productResponse = await fetch('http://localhost:5000/api/products', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(frontendFormData)
    });
    
    console.log('Product creation response status:', productResponse.status);
    console.log('Product creation response headers:', Object.fromEntries(productResponse.headers.entries()));
    
    const productData = await productResponse.json();
    console.log('Product creation response:', JSON.stringify(productData, null, 2));
    
    if (productResponse.ok) {
      console.log('✅ Frontend form structure works!');
      console.log(`Product ID: ${productData.id}`);
      console.log(`Product Name: ${productData.name}`);
    } else {
      console.log('❌ Frontend form structure failed!');
      console.log('Error:', productData.error || 'Unknown error');
      
      // Test with string values (as they might come from form)
      console.log('\nTesting with string values from form...');
      const stringFormData = {
        name: 'Frontend Test Product String',
        description: 'This is a test product with string values',
        price: '25.99',  // String value
        categoryId: '1',  // String value
        material: 'PLA',
        printTime: '3 hours',
        difficulty: 'MEDIUM',
        stockQuantity: '5'  // String value
      };
      
      console.log('Creating product with string form data:', JSON.stringify(stringFormData, null, 2));
      
      const stringResponse = await fetch('http://localhost:5000/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(stringFormData)
      });
      
      const stringData = await stringResponse.json();
      console.log('String form response status:', stringResponse.status);
      console.log('String form response:', JSON.stringify(stringData, null, 2));
    }
    
  } catch (error) {
    console.error('❌ Test failed with error:', error.message);
  }
}

testFrontendFormSubmission();