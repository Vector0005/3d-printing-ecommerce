import request from 'supertest';
import express from 'express';
import { PrismaClient } from '@prisma/client';
import jwt from 'jsonwebtoken';
import productRoutes from '../src/routes/products';
import { prisma } from './setup';

const app = express();
app.use(express.json());
app.use('/api/products', productRoutes);

const JWT_SECRET = process.env.JWT_SECRET || 'test-secret';

// Helper function to create test user and get token
const createTestUser = async (role: 'CUSTOMER' | 'ADMIN' = 'CUSTOMER') => {
  const user = await prisma.user.create({
    data: {
      email: `test-${Date.now()}@example.com`,
      password: 'hashedpassword',
      firstName: 'Test',
      lastName: 'User',
      role,
    },
  });
  
  const token = jwt.sign(
    { userId: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: '1h' }
  );
  
  return { user, token };
};

// Helper function to create test product
const createTestProduct = async () => {
  return await prisma.product.create({
    data: {
      name: 'Test 3D Print',
      slug: 'test-3d-print-' + Date.now(),
      description: 'A test 3D printed item',
      price: 29.99,
      categoryId: 1,
      material: 'PLA',
      printTime: '2 hours',
      difficulty: 'EASY',
      stockQuantity: 10,
      tags: JSON.stringify(['test', '3d-print']),
    },
  });
};

describe('Product Routes', () => {
  describe('GET /api/products', () => {
    it('should return all products with pagination', async () => {
      // Create test products
      await createTestProduct();
      await createTestProduct();
      
      const response = await request(app)
        .get('/api/products')
        .expect(200);
      
      expect(response.body.success).toBe(true);
      expect(response.body.data.products).toHaveLength(2);
      expect(response.body.data.pagination).toBeDefined();
      expect(response.body.data.pagination.total).toBe(2);
    });
    
    it('should filter products by category', async () => {
      await prisma.product.create({
        data: {
          name: 'Miniature Figure',
          description: 'Test miniature',
          price: 15.99,
          category: 'MINIATURES',
          material: 'PLA',
          printTime: 60,
          difficulty: 'BEGINNER',
          stockQuantity: 5,
        },
      });
      
      await prisma.product.create({
        data: {
          name: 'Phone Case',
          description: 'Test phone case',
          price: 25.99,
          category: 'ACCESSORIES',
          material: 'TPU',
          printTime: 90,
          difficulty: 'INTERMEDIATE',
          stockQuantity: 8,
        },
      });
      
      const response = await request(app)
        .get('/api/products?category=MINIATURES')
        .expect(200);
      
      expect(response.body.data.products).toHaveLength(1);
      expect(response.body.data.products[0].category).toBe('MINIATURES');
    });
    
    it('should search products by name', async () => {
      await createTestProduct();
      
      const response = await request(app)
        .get('/api/products?search=Test')
        .expect(200);
      
      expect(response.body.data.products).toHaveLength(1);
      expect(response.body.data.products[0].name).toContain('Test');
    });
  });
  
  describe('GET /api/products/:id', () => {
    it('should return a specific product', async () => {
      const product = await createTestProduct();
      
      const response = await request(app)
        .get(`/api/products/${product.id}`)
        .expect(200);
      
      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(product.id);
      expect(response.body.data.name).toBe(product.name);
    });
    
    it('should return 404 for non-existent product', async () => {
      const response = await request(app)
        .get('/api/products/999999')
        .expect(404);
      
      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Product not found');
    });
  });
  
  describe('POST /api/products', () => {
    it('should create a new product with admin token', async () => {
      const { token } = await createTestUser('ADMIN');
      
      const productData = {
        name: 'New 3D Print',
        description: 'A new 3D printed item',
        price: 39.99,
        category: 'DECORATIVE',
        material: 'PETG',
        printTime: 180,
        difficulty: 'ADVANCED',
        stockQuantity: 15,
        tags: ['new', 'decorative'],
      };
      
      const response = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${token}`)
        .send(productData)
        .expect(201);
      
      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe(productData.name);
      expect(response.body.data.price).toBe(productData.price);
    });
    
    it('should reject creation without admin token', async () => {
      const { token } = await createTestUser('CUSTOMER');
      
      const productData = {
        name: 'Unauthorized Product',
        description: 'Should not be created',
        price: 19.99,
        category: 'MINIATURES',
        material: 'PLA',
        printTime: 60,
        difficulty: 'BEGINNER',
        stockQuantity: 5,
      };
      
      const response = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${token}`)
        .send(productData)
        .expect(403);
      
      expect(response.body.success).toBe(false);
    });
    
    it('should validate required fields', async () => {
      const { token } = await createTestUser('ADMIN');
      
      const response = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${token}`)
        .send({})
        .expect(400);
      
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('validation');
    });
  });
  
  describe('PUT /api/products/:id', () => {
    it('should update a product with admin token', async () => {
      const { token } = await createTestUser('ADMIN');
      const product = await createTestProduct();
      
      const updateData = {
        name: 'Updated Product Name',
        price: 49.99,
      };
      
      const response = await request(app)
        .put(`/api/products/${product.id}`)
        .set('Authorization', `Bearer ${token}`)
        .send(updateData)
        .expect(200);
      
      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe(updateData.name);
      expect(response.body.data.price).toBe(updateData.price);
    });
    
    it('should reject update without admin token', async () => {
      const { token } = await createTestUser('CUSTOMER');
      const product = await createTestProduct();
      
      const response = await request(app)
        .put(`/api/products/${product.id}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'Unauthorized Update' })
        .expect(403);
      
      expect(response.body.success).toBe(false);
    });
  });
  
  describe('DELETE /api/products/:id', () => {
    it('should delete a product with admin token', async () => {
      const { token } = await createTestUser('ADMIN');
      const product = await createTestProduct();
      
      const response = await request(app)
        .delete(`/api/products/${product.id}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(200);
      
      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('deleted');
      
      // Verify product is deleted
      const deletedProduct = await prisma.product.findUnique({
        where: { id: product.id },
      });
      expect(deletedProduct).toBeNull();
    });
    
    it('should reject deletion without admin token', async () => {
      const { token } = await createTestUser('CUSTOMER');
      const product = await createTestProduct();
      
      const response = await request(app)
        .delete(`/api/products/${product.id}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(403);
      
      expect(response.body.success).toBe(false);
    });
  });
});