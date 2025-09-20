import request from 'supertest';
import express from 'express';
import { PrismaClient } from '@prisma/client';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import orderRoutes from '../src/routes/orders';
import { prisma } from './setup';

const app = express();
app.use(express.json());
app.use('/api/orders', orderRoutes);

const JWT_SECRET = process.env.JWT_SECRET || 'test-secret';

// Helper function to create test user
const createTestUser = async (role: 'CUSTOMER' | 'ADMIN' = 'CUSTOMER') => {
  const hashedPassword = await bcrypt.hash('password123', 10);
  const user = await prisma.user.create({
    data: {
      email: `test-${Date.now()}@example.com`,
      password: hashedPassword,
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

// Helper function to create test address
const createTestAddress = async (userId: number) => {
  return await prisma.address.create({
    data: {
      userId,
      firstName: 'Test',
      lastName: 'User',
      street: '123 Test St',
      city: 'Test City',
      state: 'TS',
      zipCode: '12345',
      country: 'USA',
    },
  });
};

// Helper function to create test order
const createTestOrder = async (userId: number, productId: number) => {
  const testAddress = await createTestAddress(userId);
  return await prisma.order.create({
    data: {
      userId,
      orderNumber: `ORDER-${Date.now()}`,
      status: 'PENDING',
      paymentStatus: 'PENDING',
      subtotal: 29.99,
      shipping: 5.99,
      tax: 2.40,
      total: 38.38,
      shippingAddressId: testAddress.id,
      items: {
        create: [
          {
            productId,
            quantity: 1,
            price: 29.99,
          },
        ],
      },
    },
    include: {
      items: {
        include: {
          product: true,
        },
      },
    },
  });
};

describe('Order Routes', () => {
  describe('POST /api/orders', () => {
    it('should create a new order successfully', async () => {
      const { user, token } = await createTestUser();
      const product = await createTestProduct();
      
      const orderData = {
        items: [
          {
            productId: product.id,
            quantity: 2,
          },
        ],
        shippingAddress: {
          street: '456 Order St',
          city: 'Order City',
          state: 'OC',
          zipCode: '67890',
          country: 'Order Country',
        },
      };
      
      const response = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${token}`)
        .send(orderData)
        .expect(201);
      
      expect(response.body.success).toBe(true);
      expect(response.body.data.userId).toBe(user.id);
      expect(response.body.data.status).toBe('PENDING');
      expect(response.body.data.paymentStatus).toBe('PENDING');
      expect(response.body.data.total).toBe(59.98); // 29.99 * 2
      expect(response.body.data.items).toHaveLength(1);
      expect(response.body.data.items[0].quantity).toBe(2);
      expect(response.body.data.orderNumber).toMatch(/^ORD-/);
    });
    
    it('should reject order without authentication', async () => {
      const product = await createTestProduct();
      
      const orderData = {
        items: [
          {
            productId: product.id,
            quantity: 1,
          },
        ],
        shippingAddress: {
          street: '456 Order St',
          city: 'Order City',
          state: 'OC',
          zipCode: '67890',
          country: 'Order Country',
        },
      };
      
      const response = await request(app)
        .post('/api/orders')
        .send(orderData)
        .expect(401);
      
      expect(response.body.success).toBe(false);
    });
    
    it('should reject order with non-existent product', async () => {
      const { token } = await createTestUser();
      
      const orderData = {
        items: [
          {
            productId: 999999,
            quantity: 1,
          },
        ],
        shippingAddress: {
          street: '456 Order St',
          city: 'Order City',
          state: 'OC',
          zipCode: '67890',
          country: 'Order Country',
        },
      };
      
      const response = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${token}`)
        .send(orderData)
        .expect(400);
      
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Product not found');
    });
    
    it('should reject order with insufficient stock', async () => {
      const { token } = await createTestUser();
      const product = await createTestProduct();
      
      const orderData = {
        items: [
          {
            productId: product.id,
            quantity: 20, // More than available stock (10)
          },
        ],
        shippingAddress: {
          street: '456 Order St',
          city: 'Order City',
          state: 'OC',
          zipCode: '67890',
          country: 'Order Country',
        },
      };
      
      const response = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${token}`)
        .send(orderData)
        .expect(400);
      
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('insufficient stock');
    });
  });
  
  describe('GET /api/orders', () => {
    it('should get user orders with pagination', async () => {
      const { user, token } = await createTestUser();
      const product = await createTestProduct();
      
      // Create multiple orders
      await createTestOrder(user.id, product.id);
      await createTestOrder(user.id, product.id);
      
      const response = await request(app)
        .get('/api/orders')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);
      
      expect(response.body.success).toBe(true);
      expect(response.body.data.orders).toHaveLength(2);
      expect(response.body.data.pagination).toBeDefined();
      expect(response.body.data.pagination.total).toBe(2);
    });
    
    it('should filter orders by status', async () => {
      const { user, token } = await createTestUser();
      const product = await createTestProduct();
      
      // Create orders with different statuses
      const order1 = await createTestOrder(user.id, product.id);
      await prisma.order.update({
        where: { id: order1.id },
        data: { status: 'PROCESSING' },
      });
      
      await createTestOrder(user.id, product.id); // PENDING status
      
      const response = await request(app)
        .get('/api/orders?status=PROCESSING')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);
      
      expect(response.body.data.orders).toHaveLength(1);
      expect(response.body.data.orders[0].status).toBe('PROCESSING');
    });
    
    it('should reject request without authentication', async () => {
      const response = await request(app)
        .get('/api/orders')
        .expect(401);
      
      expect(response.body.success).toBe(false);
    });
  });
  
  describe('GET /api/orders/:id', () => {
    it('should get specific order for owner', async () => {
      const { user, token } = await createTestUser();
      const product = await createTestProduct();
      const order = await createTestOrder(user.id, product.id);
      
      const response = await request(app)
        .get(`/api/orders/${order.id}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(200);
      
      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(order.id);
      expect(response.body.data.userId).toBe(user.id);
      expect(response.body.data.items).toBeDefined();
    });
    
    it('should allow admin to view any order', async () => {
      const { user: regularUser } = await createTestUser('CUSTOMER');
      const { token: adminToken } = await createTestUser('ADMIN');
      const product = await createTestProduct();
      const order = await createTestOrder(regularUser.id, product.id);
      
      const response = await request(app)
        .get(`/api/orders/${order.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);
      
      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(order.id);
    });
    
    it('should reject access to other user orders', async () => {
      const { user: user1 } = await createTestUser('CUSTOMER');
      const { token: user2Token } = await createTestUser('CUSTOMER');
      const product = await createTestProduct();
      const order = await createTestOrder(user1.id, product.id);
      
      const response = await request(app)
        .get(`/api/orders/${order.id}`)
        .set('Authorization', `Bearer ${user2Token}`)
        .expect(404);
      
      expect(response.body.success).toBe(false);
    });
  });
  
  describe('PUT /api/orders/:id/status', () => {
    it('should update order status with admin token', async () => {
      const { user } = await createTestUser('CUSTOMER');
      const { token: adminToken } = await createTestUser('ADMIN');
      const product = await createTestProduct();
      const order = await createTestOrder(user.id, product.id);
      
      const response = await request(app)
        .put(`/api/orders/${order.id}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ status: 'PROCESSING' })
        .expect(200);
      
      expect(response.body.success).toBe(true);
      expect(response.body.data.status).toBe('PROCESSING');
    });
    
    it('should update payment status when order is delivered', async () => {
      const { user } = await createTestUser('CUSTOMER');
      const { token: adminToken } = await createTestUser('ADMIN');
      const product = await createTestProduct();
      const order = await createTestOrder(user.id, product.id);
      
      const response = await request(app)
        .put(`/api/orders/${order.id}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ status: 'DELIVERED' })
        .expect(200);
      
      expect(response.body.success).toBe(true);
      expect(response.body.data.status).toBe('DELIVERED');
      expect(response.body.data.paymentStatus).toBe('PAID');
      expect(response.body.data.deliveredAt).toBeDefined();
    });
    
    it('should reject status update without admin token', async () => {
      const { user, token } = await createTestUser('CUSTOMER');
      const product = await createTestProduct();
      const order = await createTestOrder(user.id, product.id);
      
      const response = await request(app)
        .put(`/api/orders/${order.id}/status`)
        .set('Authorization', `Bearer ${token}`)
        .send({ status: 'PROCESSING' })
        .expect(403);
      
      expect(response.body.success).toBe(false);
    });
  });
  
  describe('POST /api/orders/:id/cancel', () => {
    it('should cancel order by owner', async () => {
      const { user, token } = await createTestUser();
      const product = await createTestProduct();
      const order = await createTestOrder(user.id, product.id);
      
      const response = await request(app)
        .post(`/api/orders/${order.id}/cancel`)
        .set('Authorization', `Bearer ${token}`)
        .expect(200);
      
      expect(response.body.success).toBe(true);
      expect(response.body.data.status).toBe('CANCELLED');
      expect(response.body.data.paymentStatus).toBe('REFUNDED');
    });
    
    it('should reject cancellation of non-cancellable order', async () => {
      const { user, token } = await createTestUser();
      const product = await createTestProduct();
      const order = await createTestOrder(user.id, product.id);
      
      // Update order to shipped status
      await prisma.order.update({
        where: { id: order.id },
        data: { status: 'SHIPPED' },
      });
      
      const response = await request(app)
        .post(`/api/orders/${order.id}/cancel`)
        .set('Authorization', `Bearer ${token}`)
        .expect(400);
      
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('cannot be cancelled');
    });
    
    it('should reject cancellation by non-owner', async () => {
      const { user: user1 } = await createTestUser('CUSTOMER');
      const { token: user2Token } = await createTestUser('CUSTOMER');
      const product = await createTestProduct();
      const order = await createTestOrder(user1.id, product.id);
      
      const response = await request(app)
        .post(`/api/orders/${order.id}/cancel`)
        .set('Authorization', `Bearer ${user2Token}`)
        .expect(404);
      
      expect(response.body.success).toBe(false);
    });
  });
  
  describe('GET /api/orders/admin/all', () => {
    it('should get all orders with admin token', async () => {
      const { user } = await createTestUser('CUSTOMER');
      const { token: adminToken } = await createTestUser('ADMIN');
      const product = await createTestProduct();
      
      // Create multiple orders
      await createTestOrder(user.id, product.id);
      await createTestOrder(user.id, product.id);
      
      const response = await request(app)
        .get('/api/orders/admin/all')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);
      
      expect(response.body.success).toBe(true);
      expect(response.body.data.orders).toHaveLength(2);
      expect(response.body.data.pagination).toBeDefined();
      expect(response.body.data.stats).toBeDefined();
      expect(response.body.data.stats.totalOrders).toBe(2);
    });
    
    it('should search orders by order number', async () => {
      const { user } = await createTestUser('CUSTOMER');
      const { token: adminToken } = await createTestUser('ADMIN');
      const product = await createTestProduct();
      const order = await createTestOrder(user.id, product.id);
      
      const response = await request(app)
        .get(`/api/orders/admin/all?search=${order.orderNumber}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);
      
      expect(response.body.data.orders).toHaveLength(1);
      expect(response.body.data.orders[0].orderNumber).toBe(order.orderNumber);
    });
    
    it('should reject request without admin token', async () => {
      const { token } = await createTestUser('CUSTOMER');
      
      const response = await request(app)
        .get('/api/orders/admin/all')
        .set('Authorization', `Bearer ${token}`)
        .expect(403);
      
      expect(response.body.success).toBe(false);
    });
  });
});