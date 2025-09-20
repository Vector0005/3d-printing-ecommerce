import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function showUsers() {
  try {
    console.log('=== DATABASE USERS ===');
    
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        isActive: true,
        isVerified: true,
        createdAt: true
      },
      orderBy: { id: 'asc' }
    });
    
    if (users.length === 0) {
      console.log('❌ No users found in database!');
      console.log('\n🔧 Creating admin user...');
      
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
      
      console.log('✅ Admin user created successfully!');
      console.log(`📧 Email: ${adminUser.email}`);
      console.log(`🔑 Password: admin123`);
      console.log(`👤 Role: ${adminUser.role}`);
    } else {
      console.log(`Found ${users.length} user(s):\n`);
      
      users.forEach((user, index) => {
        console.log(`${index + 1}. User ID: ${user.id}`);
        console.log(`   📧 Email: ${user.email}`);
        console.log(`   👤 Name: ${user.firstName} ${user.lastName}`);
        console.log(`   🎭 Role: ${user.role}`);
        console.log(`   ✅ Active: ${user.isActive}`);
        console.log(`   ✉️ Verified: ${user.isVerified}`);
        console.log(`   📅 Created: ${user.createdAt}`);
        
        if (user.role === 'ADMIN') {
          console.log(`   🔑 Login credentials: ${user.email} / admin123`);
        }
        console.log('');
      });
      
      // Check if we have an admin user
      const adminUsers = users.filter(u => u.role === 'ADMIN');
      if (adminUsers.length === 0) {
        console.log('⚠️  No ADMIN users found!');
        console.log('🔧 Creating admin user...');
        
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
        
        console.log('✅ Admin user created!');
        console.log(`📧 Email: ${adminUser.email}`);
        console.log(`🔑 Password: admin123`);
      } else {
        console.log('✅ Admin user(s) available for login!');
      }
    }
    
    console.log('\n=== LOGIN INSTRUCTIONS ===');
    console.log('🌐 Frontend URL: http://localhost:5173');
    console.log('📧 Admin Email: admin@3dprint.com');
    console.log('🔑 Admin Password: admin123');
    console.log('🎭 Role: ADMIN');
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

showUsers();