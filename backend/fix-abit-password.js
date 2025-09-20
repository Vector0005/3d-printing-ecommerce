// Fix password for abit@gmail.com
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function fixAbitPassword() {
  try {
    console.log('🔧 Fixing password for abit@gmail.com...');
    
    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { email: 'abit@gmail.com' }
    });
    
    if (!user) {
      console.log('❌ User abit@gmail.com not found!');
      return;
    }
    
    console.log('✅ User found:', user.email, 'Role:', user.role);
    
    // Hash the standard admin password
    const hashedPassword = await bcrypt.hash('admin123', 10);
    
    // Update the password
    await prisma.user.update({
      where: { email: 'abit@gmail.com' },
      data: { password: hashedPassword }
    });
    
    console.log('✅ Password updated successfully!');
    console.log('📧 Email: abit@gmail.com');
    console.log('🔑 New Password: admin123');
    
    // Test the new password
    const testPassword = await bcrypt.compare('admin123', hashedPassword);
    console.log('🧪 Password verification test:', testPassword ? '✅ PASSED' : '❌ FAILED');
    
  } catch (error) {
    console.error('❌ Failed to fix password:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

fixAbitPassword();