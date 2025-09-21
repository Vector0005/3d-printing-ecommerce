// Check users in database
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkUsers() {
  try {
    console.log('🔍 Checking users in database...');
    
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        isEmailVerified: true,
        createdAt: true
      }
    });
    
    console.log('📊 Found', users.length, 'users:');
    users.forEach((user, index) => {
      console.log(`${index + 1}. ${user.email} (${user.role}) - ${user.firstName} ${user.lastName}`);
      console.log(`   ID: ${user.id}, Verified: ${user.isEmailVerified}, Created: ${user.createdAt}`);
    });
    
    // Check specifically for admin user
    const adminUser = await prisma.user.findUnique({
      where: { email: 'admin@example.com' }
    });
    
    if (adminUser) {
      console.log('\n✅ Admin user found:');
      console.log('Email:', adminUser.email);
      console.log('Role:', adminUser.role);
      console.log('Verified:', adminUser.isEmailVerified);
    } else {
      console.log('\n❌ No admin user found with email admin@example.com');
    }
    
  } catch (error) {
    console.error('❌ Error checking users:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

checkUsers();