// Test script to verify product creation functionality
const API_BASE_URL = 'http://localhost:5000';

// Test data for product creation
const testProduct = {
  name: 'Test Product via Script',
  description: 'This is a test product created via script',
  price: 25.99,
  categoryId: 1, // Assuming category ID 1 exists
  material: 'PLA',
  printTime: '2 hours',
  difficulty: 'Easy',
  stockQuantity: 10
};

async function testProductCreation() {
  try {
    console.log('Testing product creation...');
    console.log('Test data:', testProduct);
    
    // First, let's check if categories exist
    console.log('\nFetching categories...');
    const categoriesResponse = await fetch(`${API_BASE_URL}/api/products/categories`);
    const categories = await categoriesResponse.json();
    console.log('Categories:', categories);
    
    // Create the product
    console.log('\nCreating product...');
    const response = await fetch(`${API_BASE_URL}/api/products`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(testProduct)
    });
    
    const result = await response.json();
    console.log('Product creation response:', result);
    
    if (response.ok) {
      console.log('✅ Product created successfully!');
    } else {
      console.log('❌ Product creation failed:', result);
    }
    
  } catch (error) {
    console.error('❌ Error creating product:', error.message);
  }
}

// Run the test
testProductCreation();