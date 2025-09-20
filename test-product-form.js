// Test product creation through admin dashboard
// Using Node.js built-in fetch (Node 18+)

async function testProductCreation() {
  try {
    console.log('🧪 Testing product creation...');
    
    // First login as admin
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
    
    if (!loginResponse.ok || !loginData.token) {
      console.log('❌ Admin login failed:', loginData.error || 'Unknown error');
      return;
    }
    
    console.log('✅ Admin login successful');
    
    // Test product creation
    const productData = {
      name: 'Test Product from Form',
      description: 'This is a test product created through the admin dashboard form to verify functionality.',
      price: 29.99,
      categoryId: 1,
      material: 'PLA',
      printTime: '2 hours',
      difficulty: 'EASY',
      stockQuantity: 10
    };
    
    const createResponse = await fetch('http://localhost:5000/api/products', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${loginData.token}`
      },
      body: JSON.stringify(productData)
    });
    
    const createData = await createResponse.json();
    
    if (createResponse.ok && createData.id) {
      console.log('✅ Product created successfully!');
      console.log('📦 Product details:', {
        id: createData.id,
        name: createData.name,
        price: createData.price,
        material: createData.material,
        difficulty: createData.difficulty
      });
    } else {
      console.log('❌ Product creation failed');
      console.log('Response status:', createResponse.status);
      console.log('Response data:', createData);
    }
    
  } catch (error) {
    console.error('❌ Test failed with error:', error.message);
  }
}

testProductCreation();