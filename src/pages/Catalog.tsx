import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button, Card, Input, Dropdown, Badge } from '../components/ui';
import { useAppDispatch, useFilteredProducts, useProductCategories, useProductFilters, useSearchQuery } from '../store/hooks';
import { setProducts, setSearchQuery, setFilters, applyFilters } from '../store/slices/productsSlice';
import { productApi } from '../services/api';
import toast from 'react-hot-toast';



const Catalog: React.FC = () => {
  const dispatch = useAppDispatch();
  const products = useFilteredProducts();
  const categories = useProductCategories();
  const filters = useProductFilters();
  const searchQuery = useSearchQuery();
  
  const [localSearchTerm, setLocalSearchTerm] = useState('');

  useEffect(() => {
    // Load products from API
    const fetchProducts = async () => {
      try {
        const response = await productApi.getProducts();
        if (response.success && response.data) {
          dispatch(setProducts(response.data.products || []));
        } else {
          toast.error('Failed to load products');
        }
      } catch (error) {
        console.error('Error fetching products:', error);
        toast.error('Failed to load products');
      }
    };
    
    fetchProducts();
  }, [dispatch]);

  useEffect(() => {
    // Apply filters whenever they change
    dispatch(applyFilters());
  }, [dispatch, searchQuery, filters]);

  const sortOptions = [
    { value: 'name', label: 'Name' },
    { value: 'price', label: 'Price' },
    { value: 'rating', label: 'Rating' },
    { value: 'newest', label: 'Newest' }
  ];

  const handleSearch = (term: string) => {
    setLocalSearchTerm(term);
    dispatch(setSearchQuery(term));
  };

  const handleCategoryChange = (category: string) => {
    dispatch(setFilters({ category: category === 'All' ? '' : category }));
  };

  const handleSortChange = (sortBy: string) => {
    dispatch(setFilters({ sortBy: sortBy as any }));
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'EASY': return 'bg-green-100 text-green-800';
      case 'MEDIUM': return 'bg-yellow-100 text-yellow-800';
      case 'ADVANCED': return 'bg-orange-100 text-orange-800';
      case 'EXPERT': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="container mx-auto px-4 py-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Product Catalog</h1>
          <p className="text-lg text-gray-600">Discover our collection of 3D printable models</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <div className="grid md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
              <Input
                placeholder="Search products..."
                value={localSearchTerm}
                onChange={(e) => handleSearch(e.target.value)}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
              <Dropdown
                items={categories.map(cat => ({ label: cat, value: cat }))}
                onSelect={(item) => handleCategoryChange(item.value)}
                placeholder={filters.category || 'All'}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Sort By</label>
              <Dropdown
                items={sortOptions}
                onSelect={(item) => handleSortChange(item.value)}
                placeholder={sortOptions.find(opt => opt.value === filters.sortBy)?.label || 'Sort By'}
              />
            </div>
            
            <div className="flex items-end">
              <Button variant="outline" className="w-full">
                Reset Filters
              </Button>
            </div>
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-6">
          <p className="text-gray-600">
            Showing {products.length} products
          </p>
        </div>

        {/* Product Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => (
            <Card key={product.id} className="overflow-hidden hover:shadow-lg transition-shadow">
              <div className="aspect-video bg-gray-200 flex items-center justify-center relative">
                <img 
                  src={product.images[0]} 
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
                <Badge 
                  className={`absolute top-2 right-2 ${getDifficultyColor(product.difficulty)}`}
                >
                  {product.difficulty}
                </Badge>
              </div>
              
              <div className="p-6">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-lg font-semibold">{product.name}</h3>
                  <span className="text-xl font-bold text-primary-600">${product.price}</span>
                </div>
                
                <p className="text-gray-600 text-sm mb-3">{product.description}</p>
                
                <div className="flex items-center mb-3">
                  <div className="flex items-center">
                    {[...Array(5)].map((_, i) => (
                      <svg
                        key={i}
                        className={`w-4 h-4 ${
                          i < Math.floor(product.rating) ? 'text-yellow-400' : 'text-gray-300'
                        }`}
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                    <span className="ml-2 text-sm text-gray-600">
                      {product.rating} ({product.reviewCount} reviews)
                    </span>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-2 text-sm text-gray-600 mb-4">
                  <div>Material: {product.material}</div>
                  <div>Print Time: {product.printTime}</div>
                </div>
                
                <div className="flex gap-2">
                  <Link to={`/product/${product.id}`} className="flex-1">
                    <Button className="w-full">
                      View Details
                    </Button>
                  </Link>
                  <Button variant="outline">
                    Add to Cart
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Load More */}
        {products.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No products found matching your criteria.</p>
            <Button 
              variant="outline" 
              className="mt-4"
              onClick={() => {
                setLocalSearchTerm('');
                dispatch(setSearchQuery(''));
                dispatch(setFilters({ category: '', sortBy: 'name' }));
              }}
            >
              Clear Filters
            </Button>
          </div>
        ) : (
          <div className="text-center mt-12">
            <Button size="lg" variant="outline">
              Load More Products
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Catalog;