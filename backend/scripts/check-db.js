const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  try {
    console.log('\n=== CHECKING DATABASE USERS ===\n');
    
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        isActive: true,
        isVerified: true
      }
    });
    
    if (users.length === 0) {
      console.log('❌ NO USERS FOUND IN DATABASE!');
      console.log('\n🔧 Creating admin user...');
      
      const hashedPassword = await bcrypt.hash('admin123', 10);
      
      await prisma.user.create({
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
      
      console.log('✅ ADMIN USER CREATED!');
      console.log('📧 Email: admin@3dprint.com');
      console.log('🔑 Password: admin123');
    } else {
      console.log(`Found ${users.length} users:\n`);
      
      users.forEach((user, i) => {
        console.log(`${i + 1}. ${user.email}`);
        console.log(`   Role: ${user.role}`);
        console.log(`   Active: ${user.isActive}`);
        console.log(`   Name: ${user.firstName} ${user.lastName}`);
        console.log('');
      });
      
      const adminUsers = users.filter(u => u.role === 'ADMIN');
      
      if (adminUsers.length === 0) {
        console.log('⚠️  NO ADMIN USERS FOUND!');
        console.log('\n🔧 Creating admin user...');
        
        const hashedPassword = await bcrypt.hash('admin123', 10);
        
        await prisma.user.create({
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
        
        console.log('✅ ADMIN USER CREATED!');
        console.log('📧 Email: admin@3dprint.com');
        console.log('🔑 Password: admin123');
      } else {
        console.log('✅ ADMIN USERS AVAILABLE:');
        adminUsers.forEach(admin => {
          console.log(`📧 ${admin.email}`);
          if (admin.email === 'admin@3dprint.com') {
            console.log('🔑 Password: admin123');
          }
        });
      }
    }
    
    console.log('\n=== LOGIN CREDENTIALS ===');
    console.log('🌐 Frontend: http://localhost:5173');
    console.log('📧 Email: admin@3dprint.com');
    console.log('🔑 Password: admin123');
    console.log('🎭 Role: ADMIN');
    console.log('\n========================\n');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

main();