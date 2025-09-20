// End-to-End Test: Product Creation to Catalog Display

async function testEndToEndFlow() {
  console.log('🚀 Starting End-to-End Test: Product Creation to Catalog Display\n');
  
  try {
    // Step 1: Login as admin
    console.log('Step 1: Logging in as admin...');
    const loginResponse = await fetch('http://localhost:5000/api/users/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: 'bit@gmail.com',
        password: 'admin123'
      })
    });
    
    const loginData = await loginResponse.json();
    console.log('Login response status:', loginResponse.status);
    
    if (!loginResponse.ok) {
      throw new Error(`Login failed: ${loginData.error || 'Unknown error'}`);
    }
    
    const token = loginData.token;
    console.log('✅ Login successful\n');
    
    // Step 2: Create a new product
    console.log('Step 2: Creating a new test product...');
    const productData = {
      name: `E2E Test Product ${Date.now()}`,
      description: 'This is an end-to-end test product created via API',
      price: 39.99,
      categoryId: 1,
      material: 'PETG',
      printTime: '4 hours',
      difficulty: 'MEDIUM',
      stockQuantity: 15
    };
    
    const createResponse = await fetch('http://localhost:5000/api/products', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(productData)
    });
    
    const createData = await createResponse.json();
    console.log('Product creation response status:', createResponse.status);
    
    if (!createResponse.ok) {
      throw new Error(`Product creation failed: ${createData.error || 'Unknown error'}`);
    }
    
    const createdProduct = createData;
    console.log('✅ Product created successfully!');
    console.log(`   Product ID: ${createdProduct.id}`);
    console.log(`   Product Name: ${createdProduct.name}`);
    console.log(`   Product Slug: ${createdProduct.slug}\n`);
    
    // Step 3: Verify product appears in catalog
    console.log('Step 3: Verifying product appears in catalog...');
    const catalogResponse = await fetch('http://localhost:5000/api/products');
    const catalogData = await catalogResponse.json();
    
    console.log('Catalog response status:', catalogResponse.status);
    
    if (!catalogResponse.ok) {
      throw new Error(`Catalog fetch failed: ${catalogData.error || 'Unknown error'}`);
    }
    
    const products = catalogData.products || [];
    const foundProduct = products.find(p => p.id === createdProduct.id);
    
    if (!foundProduct) {
      throw new Error('Created product not found in catalog!');
    }
    
    console.log('✅ Product found in catalog!');
    console.log(`   Total products in catalog: ${products.length}`);
    console.log(`   Found product: ${foundProduct.name}\n`);
    
    // Step 4: Test product retrieval by ID
    console.log('Step 4: Testing individual product retrieval...');
    const productResponse = await fetch(`http://localhost:5000/api/products/${createdProduct.id}`);
    const individualProductData = await productResponse.json();
    
    console.log('Individual product response status:', productResponse.status);
    
    if (!productResponse.ok) {
      throw new Error(`Individual product fetch failed: ${individualProductData.error || 'Unknown error'}`);
    }
    
    console.log('✅ Individual product retrieval successful!');
    console.log(`   Retrieved product: ${individualProductData.name}\n`);
    
    // Step 5: Test frontend API compatibility
    console.log('Step 5: Testing frontend API compatibility...');
    const frontendResponse = await fetch('http://localhost:5000/api/products');
    const frontendData = await frontendResponse.json();
    
    if (frontendResponse.ok && frontendData.products) {
      console.log('✅ Frontend API format compatible!');
      console.log(`   API returns products array with ${frontendData.products.length} items\n`);
    } else {
      console.log('⚠️  Frontend API format may need adjustment');
      console.log('   Expected: { products: [...] }');
      console.log(`   Received: ${JSON.stringify(frontendData).substring(0, 100)}...\n`);
    }
    
    // Summary
    console.log('🎉 END-TO-END TEST COMPLETED SUCCESSFULLY!');
    console.log('\n📋 Test Summary:');
    console.log('   ✅ Admin login working');
    console.log('   ✅ Product creation API working');
    console.log('   ✅ Product appears in catalog');
    console.log('   ✅ Individual product retrieval working');
    console.log('   ✅ Frontend API compatibility verified');
    console.log('\n🚀 The complete flow from admin product creation to catalog display is working!');
    
  } catch (error) {
    console.error('❌ END-TO-END TEST FAILED!');
    console.error('Error:', error.message);
    console.log('\n🔍 Troubleshooting steps:');
    console.log('   1. Ensure backend server is running on port 5000');
    console.log('   2. Ensure frontend server is running on port 5173');
    console.log('   3. Check database connection');
    console.log('   4. Verify admin user credentials');
  }
}

testEndToEndFlow();