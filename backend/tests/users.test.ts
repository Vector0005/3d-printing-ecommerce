import request from 'supertest';
import express from 'express';
import { PrismaClient } from '@prisma/client';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import userRoutes from '../src/routes/users';
import { prisma } from './setup';

const app = express();
app.use(express.json());
app.use('/api/users', userRoutes);

const JWT_SECRET = process.env.JWT_SECRET || 'test-secret';

// Helper function to create test user
const createTestUser = async (role: 'CUSTOMER' | 'ADMIN' = 'CUSTOMER', email?: string) => {
  const hashedPassword = await bcrypt.hash('password123', 10);
  const user = await prisma.user.create({
    data: {
      email: email || `test-${Date.now()}@example.com`,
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

describe('User Routes', () => {
  describe('POST /api/users/register', () => {
    it('should register a new user successfully', async () => {
      const userData = {
        email: 'newuser@example.com',
        password: 'password123',
        firstName: 'John',
        lastName: 'Doe',
      };
      
      const response = await request(app)
        .post('/api/users/register')
        .send(userData)
        .expect(201);
      
      expect(response.body.success).toBe(true);
      expect(response.body.data.user.email).toBe(userData.email);
      expect(response.body.data.user.firstName).toBe(userData.firstName);
      expect(response.body.data.user.lastName).toBe(userData.lastName);
      expect(response.body.data.user.password).toBeUndefined();
      expect(response.body.data.token).toBeDefined();
    });
    
    it('should reject registration with existing email', async () => {
      const email = 'existing@example.com';
      await createTestUser('CUSTOMER', email);
      
      const userData = {
        email,
        password: 'password123',
        firstName: 'Jane',
        lastName: 'Doe',
      };
      
      const response = await request(app)
        .post('/api/users/register')
        .send(userData)
        .expect(400);
      
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('already exists');
    });
    
    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/users/register')
        .send({})
        .expect(400);
      
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('validation');
    });
    
    it('should validate email format', async () => {
      const userData = {
        email: 'invalid-email',
        password: 'password123',
        firstName: 'John',
        lastName: 'Doe',
      };
      
      const response = await request(app)
        .post('/api/users/register')
        .send(userData)
        .expect(400);
      
      expect(response.body.success).toBe(false);
    });
    
    it('should validate password length', async () => {
      const userData = {
        email: 'test@example.com',
        password: '123',
        firstName: 'John',
        lastName: 'Doe',
      };
      
      const response = await request(app)
        .post('/api/users/register')
        .send(userData)
        .expect(400);
      
      expect(response.body.success).toBe(false);
    });
  });
  
  describe('POST /api/users/login', () => {
    it('should login with valid credentials', async () => {
      const email = 'login@example.com';
      await createTestUser('CUSTOMER', email);
      
      const response = await request(app)
        .post('/api/users/login')
        .send({
          email,
          password: 'password123',
        })
        .expect(200);
      
      expect(response.body.success).toBe(true);
      expect(response.body.data.user.email).toBe(email);
      expect(response.body.data.user.password).toBeUndefined();
      expect(response.body.data.token).toBeDefined();
    });
    
    it('should reject login with invalid email', async () => {
      const response = await request(app)
        .post('/api/users/login')
        .send({
          email: 'nonexistent@example.com',
          password: 'password123',
        })
        .expect(401);
      
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Invalid credentials');
    });
    
    it('should reject login with invalid password', async () => {
      const email = 'wrongpass@example.com';
      await createTestUser('CUSTOMER', email);
      
      const response = await request(app)
        .post('/api/users/login')
        .send({
          email,
          password: 'wrongpassword',
        })
        .expect(401);
      
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Invalid credentials');
    });
  });
  
  describe('GET /api/users/profile', () => {
    it('should get user profile with valid token', async () => {
      const { user, token } = await createTestUser();
      
      const response = await request(app)
        .get('/api/users/profile')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);
      
      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(user.id);
      expect(response.body.data.email).toBe(user.email);
      expect(response.body.data.password).toBeUndefined();
    });
    
    it('should reject request without token', async () => {
      const response = await request(app)
        .get('/api/users/profile')
        .expect(401);
      
      expect(response.body.success).toBe(false);
    });
    
    it('should reject request with invalid token', async () => {
      const response = await request(app)
        .get('/api/users/profile')
        .set('Authorization', 'Bearer invalid-token')
        .expect(401);
      
      expect(response.body.success).toBe(false);
    });
  });
  
  describe('PUT /api/users/profile', () => {
    it('should update user profile', async () => {
      const { user, token } = await createTestUser();
      
      const updateData = {
        firstName: 'Updated',
        lastName: 'Name',
        phone: '+1234567890',
        address: {
          street: '123 Test St',
          city: 'Test City',
          state: 'TS',
          zipCode: '12345',
          country: 'Test Country',
        },
      };
      
      const response = await request(app)
        .put('/api/users/profile')
        .set('Authorization', `Bearer ${token}`)
        .send(updateData)
        .expect(200);
      
      expect(response.body.success).toBe(true);
      expect(response.body.data.firstName).toBe(updateData.firstName);
      expect(response.body.data.lastName).toBe(updateData.lastName);
      expect(response.body.data.phone).toBe(updateData.phone);
      expect(response.body.data.address).toEqual(updateData.address);
    });
    
    it('should reject update without token', async () => {
      const response = await request(app)
        .put('/api/users/profile')
        .send({ firstName: 'Updated' })
        .expect(401);
      
      expect(response.body.success).toBe(false);
    });
  });
  
  describe('POST /api/users/change-password', () => {
    it('should change password with valid current password', async () => {
      const { token } = await createTestUser();
      
      const passwordData = {
        currentPassword: 'password123',
        newPassword: 'newpassword123',
      };
      
      const response = await request(app)
        .post('/api/users/change-password')
        .set('Authorization', `Bearer ${token}`)
        .send(passwordData)
        .expect(200);
      
      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('changed');
    });
    
    it('should reject password change with invalid current password', async () => {
      const { token } = await createTestUser();
      
      const passwordData = {
        currentPassword: 'wrongpassword',
        newPassword: 'newpassword123',
      };
      
      const response = await request(app)
        .post('/api/users/change-password')
        .set('Authorization', `Bearer ${token}`)
        .send(passwordData)
        .expect(400);
      
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Current password is incorrect');
    });
    
    it('should validate new password length', async () => {
      const { token } = await createTestUser();
      
      const passwordData = {
        currentPassword: 'password123',
        newPassword: '123',
      };
      
      const response = await request(app)
        .post('/api/users/change-password')
        .set('Authorization', `Bearer ${token}`)
        .send(passwordData)
        .expect(400);
      
      expect(response.body.success).toBe(false);
    });
  });
  
  describe('GET /api/users/admin/all', () => {
    it('should get all users with admin token', async () => {
      const { token } = await createTestUser('ADMIN');
      await createTestUser('CUSTOMER');
      await createTestUser('CUSTOMER');
      
      const response = await request(app)
        .get('/api/users/admin/all')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);
      
      expect(response.body.success).toBe(true);
      expect(response.body.data.users).toHaveLength(3);
      expect(response.body.data.pagination).toBeDefined();
    });
    
    it('should reject request without admin token', async () => {
      const { token } = await createTestUser('CUSTOMER');
      
      const response = await request(app)
        .get('/api/users/admin/all')
        .set('Authorization', `Bearer ${token}`)
        .expect(403);
      
      expect(response.body.success).toBe(false);
    });
  });
  
  describe('PUT /api/users/admin/:id/role', () => {
    it('should update user role with admin token', async () => {
      const { token } = await createTestUser('ADMIN');
      const { user: targetUser } = await createTestUser('CUSTOMER');
      
      const response = await request(app)
        .put(`/api/users/admin/${targetUser.id}/role`)
        .set('Authorization', `Bearer ${token}`)
        .send({ role: 'ADMIN' })
        .expect(200);
      
      expect(response.body.success).toBe(true);
      expect(response.body.data.role).toBe('ADMIN');
    });
    
    it('should reject role update without admin token', async () => {
      const { token } = await createTestUser('CUSTOMER');
      const { user: targetUser } = await createTestUser('CUSTOMER');
      
      const response = await request(app)
        .put(`/api/users/admin/${targetUser.id}/role`)
        .set('Authorization', `Bearer ${token}`)
        .send({ role: 'ADMIN' })
        .expect(403);
      
      expect(response.body.success).toBe(false);
    });
  });
});