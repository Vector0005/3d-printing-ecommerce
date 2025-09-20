// Using built-in fetch (Node.js 18+)

async function testProductValidation() {
  try {
    console.log('Testing product validation...');
    
    // Test with correct validation format
    const testProduct = {
      name: 'Test Validation Product',
      description: 'This is a test product to check validation',
      price: 25.99,
      categoryId: 1,
      material: 'PLA',
      printTime: '2 hours',
      difficulty: 'EASY', // Correct format
      stockQuantity: 10
    };
    
    console.log('Sending product data:', testProduct);
    
    const response = await fetch('http://localhost:5000/api/products', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer fake-token' // This will fail auth, but we want to see validation first
      },
      body: JSON.stringify(testProduct)
    });
    
    const result = await response.json();
    console.log('Response status:', response.status);
    console.log('Response body:', JSON.stringify(result, null, 2));
    
    // Test with incorrect validation format
    const testProductWrong = {
      name: 'Test Validation Product Wrong',
      description: 'This is a test product to check validation',
      price: 25.99,
      categoryId: 1,
      material: 'PLA',
      printTime: '2 hours',
      difficulty: 'Easy', // Wrong format - should be 'EASY'
      stockQuantity: 10
    };
    
    console.log('\nTesting with wrong difficulty format:', testProductWrong);
    
    const response2 = await fetch('http://localhost:5000/api/products', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer fake-token'
      },
      body: JSON.stringify(testProductWrong)
    });
    
    const result2 = await response2.json();
    console.log('Response status:', response2.status);
    console.log('Response body:', JSON.stringify(result2, null, 2));
    
  } catch (error) {
    console.error('Error:', error.message);
  }
}

testProductValidation();