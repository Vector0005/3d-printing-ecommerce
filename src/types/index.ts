// Core Types
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  avatar?: string;
  role: 'customer' | 'admin';
  createdAt: Date;
  updatedAt: Date;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  tags: string[];
  images: string[];
  modelUrl?: string;
  materials: Material[];
  dimensions: Dimensions;
  printTime: number; // in minutes
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  rating: number;
  reviewCount: number;
  inStock: boolean;
  featured: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Material {
  id: string;
  name: string;
  type: 'PLA' | 'ABS' | 'PETG' | 'TPU' | 'Resin';
  color: string;
  price: number;
  properties: MaterialProperties;
}

export interface MaterialProperties {
  strength: number;
  flexibility: number;
  printTemperature: number;
  bedTemperature: number;
  biodegradable: boolean;
}

export interface Dimensions {
  width: number;
  height: number;
  depth: number;
  unit: 'mm' | 'cm' | 'in';
}

export interface CartItem {
  id: string;
  productId: string;
  product: Product;
  quantity: number;
  selectedMaterial: Material;
  customizations: Customization[];
  price: number;
}

export interface Customization {
  type: 'color' | 'scale' | 'material' | 'text';
  value: string | number;
  label: string;
}

export interface Order {
  id: string;
  userId: string;
  items: CartItem[];
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
  status: OrderStatus;
  shippingAddress: Address;
  billingAddress: Address;
  paymentMethod: PaymentMethod;
  createdAt: Date;
  updatedAt: Date;
}

export type OrderStatus = 
  | 'pending'
  | 'processing'
  | 'printing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export interface Address {
  id?: string;
  firstName: string;
  lastName: string;
  company?: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  phone?: string;
}

export interface PaymentMethod {
  id: string;
  type: 'credit_card' | 'paypal' | 'stripe';
  last4?: string;
  brand?: string;
  expiryMonth?: number;
  expiryYear?: number;
}

export interface Review {
  id: string;
  userId: string;
  productId: string;
  rating: number;
  title: string;
  comment: string;
  images?: string[];
  verified: boolean;
  createdAt: Date;
}

// API Response Types
export interface ApiResponse<T> {
  data: T;
  message: string;
  success: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Filter and Search Types
export interface ProductFilters {
  category?: string;
  priceRange?: [number, number];
  materials?: string[];
  difficulty?: string[];
  inStock?: boolean;
  featured?: boolean;
  rating?: number;
}

export interface SearchParams {
  query?: string;
  filters?: ProductFilters;
  sortBy?: 'name' | 'price' | 'rating' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

// 3D Model Types
export interface ModelConfig {
  scale: number;
  rotation: [number, number, number];
  position: [number, number, number];
  material: Material;
  color: string;
}

export interface PrintSettings {
  layerHeight: number;
  infill: number;
  supports: boolean;
  raft: boolean;
  speed: number;
}