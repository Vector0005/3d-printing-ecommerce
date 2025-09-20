import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  try {
    console.log('🌱 Seeding database...');
    
    // Check if data already exists
    const userCount = await prisma.user.count();
    if (userCount > 0) {
      console.log('Database already seeded, skipping...');
      return;
    }

    // Create default categories
    const categories = await prisma.category.createMany({
      data: [
        {
          name: 'Accessories',
          slug: 'accessories',
          description: 'Phone cases, keychains, and other accessories',
        },
        {
          name: 'Figurines',
          slug: 'figurines',
          description: 'Collectible figurines and miniatures',
        },
        {
          name: 'Home & Office',
          slug: 'home-office',
          description: 'Organizers, decorations, and functional items',
        },
        {
          name: 'Toys & Games',
          slug: 'toys-games',
          description: 'Educational toys and game pieces',
        },
        {
          name: 'Art & Decor',
          slug: 'art-decor',
          description: 'Artistic prints and decorative items',
        },
      ],
    });

    // Create admin user
    const hashedPassword = await bcrypt.hash('admin123', 12);
    
    const adminUser = await prisma.user.create({
      data: {
        email: 'admin@3dprint.com',
        password: hashedPassword,
        firstName: 'Admin',
        lastName: 'User',
        role: 'ADMIN',
        isVerified: true,
        profile: {
          create: {
            bio: 'System Administrator',
            company: '3D Print Store',
          },
        },
      },
    });

    console.log('✅ Database seeded successfully');
    console.log(`Admin user created: ${adminUser.email}`);
    console.log('Admin credentials: admin@3dprint.com / admin123');
  } catch (error) {
    console.error('❌ Database seeding failed:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });