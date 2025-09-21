// ... existing code ...
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setIsSubmitting(true);
  
  try {
    if (selectedItem && selectedItem.type === 'product') {
      // Update existing product - use 'stock' field
      const updateData = {
        name: productForm.name,
        description: productForm.description,
        price: parseFloat(productForm.price),
        categoryId: parseInt(productForm.categoryId),
        material: productForm.material,
        printTime: productForm.printTime,
        difficulty: productForm.difficulty,
        stock: parseInt(productForm.stock) || 0  // Use 'stock' for updates
      };
      await productApi.updateProduct(selectedItem.id, updateData);
      toast.success('Product updated successfully!');
    } else {
      // Create new product - use 'stockQuantity' field
      const productData = {
        name: productForm.name,
        description: productForm.description,
        price: parseFloat(productForm.price),
        categoryId: parseInt(productForm.categoryId),
        material: productForm.material,
        printTime: productForm.printTime,
        difficulty: productForm.difficulty,
        stockQuantity: parseInt(productForm.stock) || 0  // Use 'stockQuantity' for creation
      };
      await productApi.createProduct(productData);
      toast.success('Product created successfully!');
    }
    
    setShowAddProductModal(false);
    clearProductForm();
    setSelectedItem(null);
    fetchProducts();
  } catch (error: any) {
    console.error('Product submission error:', error);
    const action = selectedItem && selectedItem.type === 'product' ? 'update' : 'create';
    toast.error(error.response?.data?.message || `Failed to ${action} product`);
  } finally {
    setIsSubmitting(false);
  }
};
// ... existing code ...