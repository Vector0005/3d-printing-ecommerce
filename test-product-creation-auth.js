// Test script to verify product creation with proper authentication
// Using built-in fetch API (Node.js 18+)

const API_BASE = 'http://localhost:5000';

async function testProductCreation() {
  try {
    console.log('🔐 Testing admin login...');
    
    // Step 1: Login as admin
    const loginResponse = await fetch(`${API_BASE}/api/users/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'admin@example.com',
        password: 'admin123'
      })
    });
    
    const loginData = await loginResponse.json();
    console.log('Login response:', loginData);
    
    if (!loginData.token) {
      throw new Error('Failed to login as admin');
    }
    
    const token = loginData.token;
    console.log('✅ Admin login successful');
    
    // Step 2: Create a test product
    console.log('📦 Creating test product...');
    
    const productData = {
      name: 'Test Product ' + Date.now(),
      description: 'This is a test product created via API',
      price: 29.99,
      material: 'PLA',
      categoryId: 1,
      printTime: '2 hours',
      difficulty: 'EASY',
      stockQuantity: 10
    };
    
    const createResponse = await fetch(`${API_BASE}/api/products`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(productData)
    });
    
    const createData = await createResponse.json();
    console.log('Product creation response:', createData);
    
    if (createData.id) {
      console.log('✅ Product created successfully!');
      console.log('Product ID:', createData.id);
      console.log('Product Name:', createData.name);
      console.log('Stock Quantity:', createData.stockQuantity);
    } else {
      console.log('❌ Product creation failed:', createData.error || createData.message);
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testProductCreation();