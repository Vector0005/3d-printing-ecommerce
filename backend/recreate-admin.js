// Recreate admin user with fresh password
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function recreateAdmin() {
  try {
    console.log('🔧 Recreating admin user...');
    
    // Delete existing admin user if exists
    await prisma.user.deleteMany({
      where: { email: 'admin@example.com' }
    });
    
    console.log('🗑️ Deleted existing admin user');
    
    // Hash password
    const hashedPassword = await bcrypt.hash('admin123', 10);
    console.log('🔐 Password hashed');
    
    // Create admin user
    const admin = await prisma.user.create({
      data: {
        email: 'admin@example.com',
        password: hashedPassword,
        firstName: 'Admin',
        lastName: 'User',
        role: 'ADMIN',
        isVerified: true
      }
    });
    
    console.log('✅ Admin user created successfully!');
    console.log('📧 Email: admin@example.com');
    console.log('🔑 Password: admin123');
    console.log('👤 User ID:', admin.id);
    
    // Test password verification
    const isValid = await bcrypt.compare('admin123', admin.password);
    console.log('🧪 Password verification test:', isValid ? '✅ PASSED' : '❌ FAILED');
    
  } catch (error) {
    console.error('❌ Failed to recreate admin user:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

recreateAdmin();