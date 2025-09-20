// Check password hash for admin user
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function checkPassword() {
  try {
    console.log('🔍 Checking admin password...');
    
    const adminUser = await prisma.user.findUnique({
      where: { email: 'admin@example.com' },
      select: {
        id: true,
        email: true,
        password: true,
        role: true
      }
    });
    
    if (!adminUser) {
      console.log('❌ Admin user not found');
      return;
    }
    
    console.log('✅ Admin user found:');
    console.log('Email:', adminUser.email);
    console.log('Role:', adminUser.role);
    console.log('Password hash:', adminUser.password);
    
    // Test password verification
    const testPasswords = ['admin123', 'Admin123', 'admin', 'password'];
    
    for (const testPassword of testPasswords) {
      const isValid = await bcrypt.compare(testPassword, adminUser.password);
      console.log(`Password '${testPassword}': ${isValid ? '✅ VALID' : '❌ Invalid'}`);
    }
    
    // Also test creating a new hash for 'admin123'
    console.log('\n🔧 Creating new hash for "admin123":');
    const newHash = await bcrypt.hash('admin123', 10);
    console.log('New hash:', newHash);
    const newHashValid = await bcrypt.compare('admin123', newHash);
    console.log('New hash verification:', newHashValid ? '✅ VALID' : '❌ Invalid');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

checkPassword();