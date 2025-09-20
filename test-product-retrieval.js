// Test product retrieval API

async function testProductRetrieval() {
  try {
    console.log('Testing product retrieval API...');
    
    // Test getting all products
    const productsResponse = await fetch('http://localhost:5000/api/products');
    const productsData = await productsResponse.json();
    
    console.log('Products API response status:', productsResponse.status);
    console.log('Products API response:', JSON.stringify(productsData, null, 2));
    
    if (productsResponse.ok) {
      console.log('✅ Products retrieval successful!');
      console.log(`Found ${productsData.products?.length || 0} products`);
      
      // Test getting a specific product if any exist
      if (productsData.products && productsData.products.length > 0) {
        const firstProduct = productsData.products[0];
        console.log('\nTesting single product retrieval...');
        
        const singleProductResponse = await fetch(`http://localhost:5000/api/products/${firstProduct.id}`);
        const singleProductData = await singleProductResponse.json();
        
        console.log('Single product API response status:', singleProductResponse.status);
        console.log('Single product API response:', JSON.stringify(singleProductData, null, 2));
        
        if (singleProductResponse.ok) {
          console.log('✅ Single product retrieval successful!');
        } else {
          console.log('❌ Single product retrieval failed!');
        }
      }
    } else {
      console.log('❌ Products retrieval failed!');
      console.log('Error:', productsData.error || 'Unknown error');
    }
    
  } catch (error) {
    console.error('❌ Test failed with error:', error.message);
  }
}

testProductRetrieval();