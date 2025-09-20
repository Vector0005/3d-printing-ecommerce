import Joi from 'joi';

// Common validation patterns
const emailSchema = Joi.string().email().lowercase().trim();
const passwordSchema = Joi.string().min(8).max(128).pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/);
const phoneSchema = Joi.string().pattern(/^[+]?[1-9]?[0-9]{7,15}$/);
const nameSchema = Joi.string().min(1).max(50).trim();
const idSchema = Joi.number().integer().positive();
const slugSchema = Joi.string().pattern(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const priceSchema = Joi.number().positive().precision(2);
const quantitySchema = Joi.number().integer().min(1).max(999);

// User validation schemas
export const userSchemas = {
  register: Joi.object({
    email: emailSchema.required(),
    password: passwordSchema.required().messages({
      'string.pattern.base': 'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character',
    }),
    firstName: nameSchema.required(),
    lastName: nameSchema.required(),
    phone: phoneSchema.optional(),
  }),

  login: Joi.object({
    email: emailSchema.required(),
    password: Joi.string().required(),
  }),

  updateProfile: Joi.object({
    firstName: nameSchema.optional(),
    lastName: nameSchema.optional(),
    phone: phoneSchema.optional(),
    address: Joi.object({
      street: Joi.string().max(200).optional(),
      city: Joi.string().max(100).optional(),
      state: Joi.string().max(100).optional(),
      zipCode: Joi.string().max(20).optional(),
      country: Joi.string().max(100).optional(),
    }).optional(),
    profile: Joi.object({
      bio: Joi.string().max(500).optional(),
      website: Joi.string().uri().optional(),
      company: Joi.string().max(100).optional(),
    }).optional(),
  }),

  changePassword: Joi.object({
    currentPassword: Joi.string().required(),
    newPassword: passwordSchema.required(),
  }),

  forgotPassword: Joi.object({
    email: emailSchema.required(),
  }),

  resetPassword: Joi.object({
    token: Joi.string().required(),
    password: passwordSchema.required(),
  }),
};

// Address validation schemas
export const addressSchemas = {
  create: Joi.object({
    type: Joi.string().valid('SHIPPING', 'BILLING').default('SHIPPING'),
    firstName: nameSchema.required(),
    lastName: nameSchema.required(),
    street: Joi.string().min(5).max(200).required(),
    city: Joi.string().min(2).max(100).required(),
    state: Joi.string().min(2).max(100).required(),
    zipCode: Joi.string().min(3).max(20).required(),
    country: Joi.string().min(2).max(100).required(),
    isDefault: Joi.boolean().default(false),
  }),

  update: Joi.object({
    type: Joi.string().valid('SHIPPING', 'BILLING').optional(),
    firstName: nameSchema.optional(),
    lastName: nameSchema.optional(),
    street: Joi.string().min(5).max(200).optional(),
    city: Joi.string().min(2).max(100).optional(),
    state: Joi.string().min(2).max(100).optional(),
    zipCode: Joi.string().min(3).max(20).optional(),
    country: Joi.string().min(2).max(100).optional(),
    isDefault: Joi.boolean().optional(),
  }),
};

// Product validation schemas
export const productSchemas = {
  create: Joi.object({
    name: Joi.string().min(3).max(200).required(),
    slug: slugSchema.optional(),
    description: Joi.string().min(10).max(2000).required(),
    shortDesc: Joi.string().max(500).optional(),
    price: priceSchema.required(),
    comparePrice: priceSchema.optional(),
    sku: Joi.string().max(50).optional(),
    categoryId: idSchema.required(),
    material: Joi.string().min(2).max(50).required(),
    printTime: Joi.string().min(3).max(50).required(),
    difficulty: Joi.string().valid('EASY', 'MEDIUM', 'ADVANCED', 'EXPERT').required(),
    stockQuantity: Joi.number().integer().min(0).default(0),
    isCustomizable: Joi.boolean().default(false),
    isFeatured: Joi.boolean().default(false),
    weight: Joi.number().positive().optional(),
    dimensions: Joi.object({
      length: Joi.number().positive(),
      width: Joi.number().positive(),
      height: Joi.number().positive(),
    }).optional(),
    tags: Joi.array().items(Joi.string().max(30)).max(10).default([]),
    seoTitle: Joi.string().max(60).optional(),
    seoDescription: Joi.string().max(160).optional(),
  }),

  update: Joi.object({
    name: Joi.string().min(3).max(200).optional(),
    slug: slugSchema.optional(),
    description: Joi.string().min(10).max(2000).optional(),
    shortDesc: Joi.string().max(500).optional(),
    price: priceSchema.optional(),
    comparePrice: priceSchema.optional(),
    sku: Joi.string().max(50).optional(),
    categoryId: idSchema.optional(),
    material: Joi.string().min(2).max(50).optional(),
    printTime: Joi.string().min(3).max(50).optional(),
    difficulty: Joi.string().valid('EASY', 'MEDIUM', 'ADVANCED', 'EXPERT').optional(),
    stockQuantity: Joi.number().integer().min(0).optional(),
    isCustomizable: Joi.boolean().optional(),
    isFeatured: Joi.boolean().optional(),
    isActive: Joi.boolean().optional(),
    weight: Joi.number().positive().optional(),
    dimensions: Joi.object({
      length: Joi.number().positive(),
      width: Joi.number().positive(),
      height: Joi.number().positive(),
    }).optional(),
    tags: Joi.array().items(Joi.string().max(30)).max(10).optional(),
    seoTitle: Joi.string().max(60).optional(),
    seoDescription: Joi.string().max(160).optional(),
  }),

  query: Joi.object({
    category: Joi.string().optional(),
    material: Joi.string().optional(),
    difficulty: Joi.string().valid('EASY', 'MEDIUM', 'ADVANCED', 'EXPERT').optional(),
    minPrice: Joi.number().min(0).optional(),
    maxPrice: Joi.number().min(0).optional(),
    search: Joi.string().max(100).optional(),
    sortBy: Joi.string().valid('name', 'price', 'rating', 'createdAt').default('name'),
    sortOrder: Joi.string().valid('asc', 'desc').default('asc'),
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(12),
    featured: Joi.boolean().optional(),
  }),

  params: Joi.object({
    id: Joi.string().required()
  }),
};

// Category validation schemas
export const categorySchemas = {
  create: Joi.object({
    name: Joi.string().min(2).max(100).required(),
    slug: slugSchema.optional(),
    description: Joi.string().max(500).optional(),
    image: Joi.string().uri().optional(),
  }),

  update: Joi.object({
    name: Joi.string().min(2).max(100).optional(),
    slug: slugSchema.optional(),
    description: Joi.string().max(500).optional(),
    image: Joi.string().uri().optional(),
    isActive: Joi.boolean().optional(),
  }),
};

// Order validation schemas
export const orderSchemas = {
  create: Joi.object({
    items: Joi.array().items(
      Joi.object({
        productId: idSchema.required(),
        quantity: quantitySchema.required(),
        customization: Joi.object().optional(),
      })
    ).min(1).required(),
    shippingAddressId: idSchema.required(),
    paymentMethod: Joi.string().valid('credit_card', 'paypal', 'stripe').required(),
    notes: Joi.string().max(500).optional(),
  }),

  updateStatus: Joi.object({
    status: Joi.string().valid(
      'PENDING', 'CONFIRMED', 'PROCESSING', 'PRINTING', 
      'PRINTED', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'REFUNDED'
    ).required(),
    trackingNumber: Joi.string().max(100).optional(),
    notes: Joi.string().max(500).optional(),
  }),

  query: Joi.object({
    status: Joi.string().valid(
      'PENDING', 'CONFIRMED', 'PROCESSING', 'PRINTING', 
      'PRINTED', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'REFUNDED'
    ).optional(),
    paymentStatus: Joi.string().valid(
      'PENDING', 'PAID', 'FAILED', 'REFUNDED', 'PARTIALLY_REFUNDED'
    ).optional(),
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10),
    sortBy: Joi.string().valid('createdAt', 'total', 'status').default('createdAt'),
    sortOrder: Joi.string().valid('asc', 'desc').default('desc'),
  }),
};

// Cart validation schemas
export const cartSchemas = {
  addItem: Joi.object({
    productId: idSchema.required(),
    quantity: quantitySchema.required(),
    customization: Joi.object().optional(),
  }),

  updateItem: Joi.object({
    quantity: quantitySchema.required(),
    customization: Joi.object().optional(),
  }),
};

// Review validation schemas
export const reviewSchemas = {
  create: Joi.object({
    productId: idSchema.required(),
    rating: Joi.number().integer().min(1).max(5).required(),
    title: Joi.string().max(100).optional(),
    comment: Joi.string().max(1000).optional(),
  }),

  update: Joi.object({
    rating: Joi.number().integer().min(1).max(5).optional(),
    title: Joi.string().max(100).optional(),
    comment: Joi.string().max(1000).optional(),
  }),

  query: Joi.object({
    productId: idSchema.optional(),
    rating: Joi.number().integer().min(1).max(5).optional(),
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10),
    sortBy: Joi.string().valid('createdAt', 'rating').default('createdAt'),
    sortOrder: Joi.string().valid('asc', 'desc').default('desc'),
  }),
};

// Upload validation schemas
export const uploadSchemas = {
  metadata: Joi.object({
    description: Joi.string().max(500).optional(),
    tags: Joi.array().items(Joi.string().max(30)).max(10).optional(),
    isPublic: Joi.boolean().default(false),
  }),
};

// Common parameter validation
export const paramSchemas = {
  id: Joi.object({
    id: idSchema.required(),
  }),

  slug: Joi.object({
    slug: slugSchema.required(),
  }),
};

// Pagination schema
export const paginationSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
});