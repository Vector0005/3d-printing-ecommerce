import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  images: string[];
  category: string;
  tags: string[];
  materials: string[];
  colors: string[];
  specifications: {
    dimensions: string;
    weight: string;
    printTime: string;
    difficulty: 'Easy' | 'Medium' | 'Hard';
  };
  rating: number;
  reviewCount: number;
  inStock: boolean;
  featured: boolean;
}

export interface ProductsState {
  items: Product[];
  filteredItems: Product[];
  currentProduct: Product | null;
  categories: string[];
  filters: {
    category: string;
    priceRange: [number, number];
    materials: string[];
    inStock: boolean;
    sortBy: 'name' | 'price' | 'rating' | 'newest';
    sortOrder: 'asc' | 'desc';
  };
  searchQuery: string;
  isLoading: boolean;
  error: string | null;
}

const initialState: ProductsState = {
  items: [],
  filteredItems: [],
  currentProduct: null,
  categories: ['Miniatures', 'Home & Garden', 'Jewelry', 'Toys & Games', 'Art & Decor', 'Tools & Parts'],
  filters: {
    category: '',
    priceRange: [0, 1000],
    materials: [],
    inStock: true,
    sortBy: 'name',
    sortOrder: 'asc',
  },
  searchQuery: '',
  isLoading: false,
  error: null,
};

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    setProducts: (state, action: PayloadAction<Product[]>) => {
      state.items = action.payload;
      state.filteredItems = action.payload;
    },

    setCurrentProduct: (state, action: PayloadAction<Product | null>) => {
      state.currentProduct = action.payload;
    },

    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },

    setFilters: (state, action: PayloadAction<Partial<ProductsState['filters']>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },

    applyFilters: (state) => {
      let filtered = [...state.items];

      // Search query filter
      if (state.searchQuery) {
        filtered = filtered.filter(product =>
          product.name.toLowerCase().includes(state.searchQuery.toLowerCase()) ||
          product.description.toLowerCase().includes(state.searchQuery.toLowerCase()) ||
          product.tags.some(tag => tag.toLowerCase().includes(state.searchQuery.toLowerCase()))
        );
      }

      // Category filter
      if (state.filters.category) {
        filtered = filtered.filter(product => product.category === state.filters.category);
      }

      // Price range filter
      filtered = filtered.filter(product =>
        product.price >= state.filters.priceRange[0] &&
        product.price <= state.filters.priceRange[1]
      );

      // Materials filter
      if (state.filters.materials.length > 0) {
        filtered = filtered.filter(product =>
          state.filters.materials.some(material => product.materials.includes(material))
        );
      }

      // In stock filter
      if (state.filters.inStock) {
        filtered = filtered.filter(product => product.inStock);
      }

      // Sorting
      filtered.sort((a, b) => {
        let comparison = 0;
        switch (state.filters.sortBy) {
          case 'name':
            comparison = a.name.localeCompare(b.name);
            break;
          case 'price':
            comparison = a.price - b.price;
            break;
          case 'rating':
            comparison = a.rating - b.rating;
            break;
          case 'newest':
            // Assuming newer products have higher IDs
            comparison = parseInt(a.id) - parseInt(b.id);
            break;
        }
        return state.filters.sortOrder === 'desc' ? -comparison : comparison;
      });

      state.filteredItems = filtered;
    },

    clearFilters: (state) => {
      state.filters = initialState.filters;
      state.searchQuery = '';
      state.filteredItems = state.items;
    },

    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },

    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
  },
});

export const {
  setProducts,
  setCurrentProduct,
  setSearchQuery,
  setFilters,
  applyFilters,
  clearFilters,
  setLoading,
  setError,
} = productsSlice.actions;

export default productsSlice.reducer;