// API Service for Frontend-Backend Communication

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// API Response types
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// HTTP Client class
class ApiClient {
  private baseURL: string;
  private defaultHeaders: Record<string, string>;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
    this.defaultHeaders = {
      'Content-Type': 'application/json',
    };
  }

  // Set authorization token
  setAuthToken(token: string | null) {
    if (token) {
      this.defaultHeaders['Authorization'] = `Bearer ${token}`;
    } else {
      delete this.defaultHeaders['Authorization'];
    }
  }

  // Generic request method
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseURL}${endpoint}`;
    
    try {
      const response = await fetch(url, {
        ...options,
        credentials: 'include',
        headers: {
          ...this.defaultHeaders,
          ...options.headers,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: data.error || data.message || 'Request failed',
        };
      }

      return {
        success: true,
        data: data.data || data,
      };
    } catch (error) {
      console.error('API Request failed:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Network error',
      };
    }
  }

  // HTTP Methods
  async get<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  async post<T>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async put<T>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async delete<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }

  // Health check
  async healthCheck(): Promise<ApiResponse<{ status: string; message: string }>> {
    return this.get('/health');
  }
}

// Create API client instance
export const apiClient = new ApiClient(API_BASE_URL);

// Product API methods
export const productApi = {
  // Get all products with optional filters
  getProducts: async (params?: {
    category?: string;
    search?: string;
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }) => {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          searchParams.append(key, value.toString());
        }
      });
    }
    
    const endpoint = `/api/products${searchParams.toString() ? `?${searchParams.toString()}` : ''}`;
    return apiClient.get(endpoint);
  },

  // Get single product by ID
  getProduct: async (id: string) => {
    return apiClient.get(`/api/products/${id}`);
  },

  // Create new product (admin only)
  createProduct: async (productData: {
    name: string;
    description: string;
  
    price: number;
    material: string;
    categoryId: number;
    tags?: string[];
    specifications?: any;
    images?: string[];
    stockQuantity?: number;
    printTime: string;
    difficulty: string;
    dimensions?: any;
  }) => {
    return apiClient.post('/api/products', productData);
  },

  // Update product (admin only)
  updateProduct: async (id: string, productData: {
    name?: string;
    description?: string;
    price?: number;
    material?: string;
    categoryId?: number;
    tags?: string[];
    specifications?: any;
    images?: string[];
    stockQuantity?: number;
    dimensions?: any;
  }) => {
    return apiClient.put(`/api/products/${id}`, productData);
  },

  // Delete product (admin only)
  deleteProduct: async (id: string) => {
    return apiClient.delete(`/api/products/${id}`);
  },

  // Get product categories
  getCategories: async () => {
    return apiClient.get('/api/products/categories');
  },
};

// User API methods
export const userApi = {
  // Register new user
  register: async (userData: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
  }) => {
    return apiClient.post('/api/users/register', userData);
  },

  // Login user
  login: async (credentials: { email: string; password: string }) => {
    return apiClient.post('/api/users/login', credentials);
  },

  // Get user profile
  getProfile: async () => {
    return apiClient.get('/api/users/profile');
  },

  // Update user profile
  updateProfile: async (userData: any) => {
    return apiClient.put('/api/users/profile', userData);
  },
};

// Cart API methods
export const cartApi = {
  // Get user's cart
  getCart: async () => {
    return apiClient.get('/api/cart');
  },

  // Add item to cart
  addItem: async (item: { productId: string; quantity: number; customization?: any }) => {
    return apiClient.post('/api/cart/items', item);
  },

  // Update cart item
  updateItem: async (itemId: string, updates: { quantity?: number; customization?: any }) => {
    return apiClient.put(`/api/cart/items/${itemId}`, updates);
  },

  // Remove item from cart
  removeItem: async (itemId: string) => {
    return apiClient.delete(`/api/cart/items/${itemId}`);
  },
};

// Order API methods
export const orderApi = {
  // Create new order
  createOrder: async (orderData: any) => {
    return apiClient.post('/api/orders', orderData);
  },

  // Get user's orders
  getOrders: async () => {
    return apiClient.get('/api/orders');
  },

  // Get single order
  getOrder: async (orderId: string) => {
    return apiClient.get(`/api/orders/${orderId}`);
  },
};

// Admin API methods
export const adminApi = {
  // Get all customers (admin only)
  getCustomers: async (params?: {
    page?: number;
    limit?: number;
    search?: string;
  }) => {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          searchParams.append(key, value.toString());
        }
      });
    }
    
    const endpoint = `/api/users${searchParams.toString() ? `?${searchParams.toString()}` : ''}`;
    return apiClient.get(endpoint);
  },

  // Get all orders (admin only)
  getAllOrders: async (params?: {
    page?: number;
    limit?: number;
    status?: string;
  }) => {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          searchParams.append(key, value.toString());
        }
      });
    }
    
    const endpoint = `/api/orders/admin/all${searchParams.toString() ? `?${searchParams.toString()}` : ''}`;
    return apiClient.get(endpoint);
  },

  // Update order status (admin only)
  updateOrderStatus: async (orderId: string, status: string) => {
    return apiClient.put(`/api/admin/orders/${orderId}`, { status });
  },

  // Delete customer (admin only)
  deleteCustomer: async (customerId: string) => {
    return apiClient.delete(`/api/users/${customerId}`);
  },

  // Get dashboard analytics (admin only)
  getAnalytics: async () => {
    return apiClient.get('/api/admin/analytics');
  },
};

// Customer API methods (alias for user management)
export const customerApi = {
  // Get all customers
  getCustomers: adminApi.getCustomers,
  
  // Delete customer
  deleteCustomer: adminApi.deleteCustomer,
};

// Upload API methods
export const uploadApi = {
  // Upload product images
  uploadImages: async (files: FileList | File[]) => {
    const formData = new FormData();
    Array.from(files).forEach(file => {
      formData.append('files', file);
    });
    
    return apiClient.post('/api/upload/design', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  // Upload single image
  uploadImage: async (file: File) => {
    const formData = new FormData();
    formData.append('files', file);
    
    return apiClient.post('/api/upload/design', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  // Upload avatar
  uploadAvatar: async (file: File) => {
    const formData = new FormData();
    formData.append('avatar', file);
    
    return apiClient.post('/api/upload/avatar', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  // Get user files
  getUserFiles: async (userId: string) => {
    return apiClient.get(`/api/upload/files/${userId}`);
  },

  // Delete file
  deleteFile: async (fileId: string) => {
    return apiClient.delete(`/api/upload/files/${fileId}`);
  },

  // Analyze 3D model
  analyzeModel: async (filename: string) => {
    return apiClient.get(`/api/upload/analyze/${filename}`);
  },
};

// Export the main API client
export default apiClient;