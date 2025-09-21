const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  try {
    console.log('\n=== DATABASE DATA OVERVIEW ===\n');
    
    // Check users
    const userCount = await prisma.user.count();
    console.log(`👥 Users: ${userCount}`);
    
    // Check products
    const productCount = await prisma.product.count();
    console.log(`📦 Products: ${productCount}`);
    
    // Check categories
    const categoryCount = await prisma.category.count();
    console.log(`🏷️  Categories: ${categoryCount}`);
    
    // Check orders
    const orderCount = await prisma.order.count();
    console.log(`🛒 Orders: ${orderCount}`);
    
    // Check reviews
    const reviewCount = await prisma.review.count();
    console.log(`⭐ Reviews: ${reviewCount}`);
    
    console.log('\n=== SAMPLE DATA ===\n');
    
    if (userCount > 0) {
      const users = await prisma.user.findMany({
        take: 3,
        select: {
          email: true,
          role: true,
          firstName: true,
          lastName: true
        }
      });
      console.log('Users:');
      users.forEach(user => {
        console.log(`  - ${user.email} (${user.role}) - ${user.firstName} ${user.lastName}`);
      });
    }
    
    if (productCount > 0) {
      const products = await prisma.product.findMany({
        take: 3,
        select: {
          name: true,
          price: true,
          category: {
            select: {
              name: true
            }
          }
        }
      });
      console.log('\nProducts:');
      products.forEach(product => {
        console.log(`  - ${product.name} - $${product.price} (${product.category?.name || 'No category'})`);
      });
    }
    
    if (categoryCount > 0) {
      const categories = await prisma.category.findMany({
        select: {
          name: true,
          _count: {
            select: {
              products: true
            }
          }
        }
      });
      console.log('\nCategories:');
      categories.forEach(category => {
        console.log(`  - ${category.name} (${category._count.products} products)`);
      });
    }
    
  } catch (error) {
    console.error('Error checking database:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();