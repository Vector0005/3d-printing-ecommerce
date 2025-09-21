// Test script for Admin Dashboard functionality
// Using Node.js built-in fetch (available in Node 18+)

const API_BASE = 'http://localhost:5000';
const ADMIN_EMAIL = 'bit@gmail.com';
const ADMIN_PASSWORD = 'admin123';

let authToken = '';

async function loginAsAdmin() {
  console.log('🔐 Logging in as admin...');
  
  const response = await fetch(`${API_BASE}/api/users/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD
    })
  });
  
  const data = await response.json();
  
  if (response.ok && (data.success || data.token)) {
    authToken = data.token;
    console.log('✅ Admin login successful');
    return true;
  } else {
    console.error('❌ Admin login failed:', data.message || data.error);
    return false;
  }
}

async function testCategoriesEndpoint() {
  console.log('\n📂 Testing categories endpoint...');
  
  const response = await fetch(`${API_BASE}/api/products/categories`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${authToken}`
    }
  });
  
  const data = await response.json();
  
  if (data.success && data.data) {
    console.log('✅ Categories fetched successfully');
    console.log(`📊 Found ${data.data.length} categories:`);
    data.data.forEach(cat => {
      console.log(`   - ${cat.name} (ID: ${cat.id})`);
    });
    return data.data;
  } else {
    console.error('❌ Failed to fetch categories:', data.error);
    return [];
  }
}

async function testProductsEndpoint() {
  console.log('\n📦 Testing products endpoint...');
  
  const response = await fetch(`${API_BASE}/api/products`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${authToken}`
    }
  });
  
  const data = await response.json();
  
  if (data.products) {
    console.log('✅ Products fetched successfully');
    console.log(`📊 Found ${data.products.length} products`);
    console.log(`📄 Total products in database: ${data.pagination.totalProducts}`);
    return data.products;
  } else {
    console.error('❌ Failed to fetch products:', data.error);
    return [];
  }
}

async function testCreateProduct(categories) {
  if (categories.length === 0) {
    console.log('⚠️  No categories available, skipping product creation test');
    return null;
  }
  
  console.log('\n➕ Testing product creation...');
  
  const testProduct = {
    name: `Test Admin Product ${Date.now()}`,
    description: 'A test product created from admin dashboard test',
    price: 29.99,
    categoryId: categories[0].id,
    material: 'PLA',
    printTime: '2 hours',
    difficulty: 'EASY',
    stockQuantity: 10
  };
  
  const response = await fetch(`${API_BASE}/api/products`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${authToken}`
    },
    body: JSON.stringify(testProduct)
  });
  
  const data = await response.json();
  
  if (response.ok && data.id) {
    console.log('✅ Product created successfully');
    console.log(`📦 Product ID: ${data.id}`);
    console.log(`📝 Product Name: ${data.name}`);
    console.log(`💰 Price: $${data.price}`);
    return data;
  } else {
    console.error('❌ Failed to create product:', data.message || data.error);
    console.log('Response status:', response.status);
    console.log('Response data:', JSON.stringify(data, null, 2));
    return null;
  }
}

async function runAdminDashboardTests() {
  console.log('🚀 Starting Admin Dashboard Tests\n');
  
  try {
    // Test 1: Admin Login
    const loginSuccess = await loginAsAdmin();
    if (!loginSuccess) {
      console.log('❌ Cannot proceed without admin login');
      return;
    }
    
    // Test 2: Categories Endpoint
    const categories = await testCategoriesEndpoint();
    
    // Test 3: Products Endpoint
    const products = await testProductsEndpoint();
    
    // Test 4: Product Creation
    const newProduct = await testCreateProduct(categories);
    
    // Test 5: Verify product was added
    if (newProduct) {
      console.log('\n🔄 Verifying product was added...');
      const updatedProducts = await testProductsEndpoint();
      const foundProduct = updatedProducts.find(p => p.id === newProduct.id);
      
      if (foundProduct) {
        console.log('✅ Product verification successful');
        console.log('📊 Admin dashboard functionality is working correctly!');
      } else {
        console.log('⚠️  Product not found in updated list');
      }
    }
    
    console.log('\n🎉 Admin Dashboard Tests Completed!');
    console.log('\n📋 Summary:');
    console.log(`   - Categories available: ${categories.length}`);
    console.log(`   - Products in database: ${products.length}`);
    console.log(`   - Product creation: ${newProduct ? 'Success' : 'Failed'}`);
    
  } catch (error) {
    console.error('💥 Test failed with error:', error.message);
  }
}

// Run the tests
runAdminDashboardTests();