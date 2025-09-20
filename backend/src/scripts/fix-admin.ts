import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function fixAdmin() {
  try {
    console.log('Fixing admin user...');
    
    // Check if admin@3dprint.com exists
    const existingAdmin = await prisma.user.findUnique({
      where: { email: 'admin@3dprint.com' }
    });
    
    if (existingAdmin) {
      console.log('Admin user already exists with correct email');
      // Update role to ADMIN if it's not already
      if (existingAdmin.role !== 'ADMIN') {
        await prisma.user.update({
          where: { email: 'admin@3dprint.com' },
          data: { role: 'ADMIN' }
        });
        console.log('Updated admin user role to ADMIN');
      }
    } else {
      // Create new admin user
      const hashedPassword = await bcrypt.hash('admin123', 10);
      
      const adminUser = await prisma.user.create({
        data: {
          email: 'admin@3dprint.com',
          password: hashedPassword,
          firstName: 'Admin',
          lastName: 'User',
          role: 'ADMIN',
          isActive: true,
          isVerified: true
        }
      });
      
      console.log('Created new admin user:', adminUser.email);
    }
    
    // Update existing admin@example.com to ADMIN role if it exists
    const oldAdmin = await prisma.user.findUnique({
      where: { email: 'admin@example.com' }
    });
    
    if (oldAdmin && oldAdmin.role !== 'ADMIN') {
      await prisma.user.update({
        where: { email: 'admin@example.com' },
        data: { role: 'ADMIN' }
      });
      console.log('Updated admin@example.com role to ADMIN');
    }
    
    // Show all users
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        isActive: true
      }
    });
    
    console.log('\nAll users in database:');
    users.forEach(user => {
      console.log(`- Email: ${user.email}, Role: ${user.role}, Active: ${user.isActive}`);
    });
    
  } catch (error) {
    console.error('Error fixing admin:', error);
  } finally {
    await prisma.$disconnect();
  }
}

fixAdmin();