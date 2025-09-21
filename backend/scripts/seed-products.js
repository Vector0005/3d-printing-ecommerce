// Seed sample 3D printing products
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seedProducts() {
  try {
    console.log('🌱 Seeding sample products...');
    
    // Get or create categories
    const miniatureCategory = await prisma.category.upsert({
      where: { name: 'Miniature' },
      update: {},
      create: {
        name: 'Miniature',
        slug: 'miniature',
        description: 'Small detailed figurines and models'
      }
    });

    const decorativeCategory = await prisma.category.upsert({
      where: { name: 'Decorative' },
      update: {},
      create: {
        name: 'Decorative',
        slug: 'decorative',
        description: 'Decorative items and home accessories'
      }
    });

    const functionalCategory = await prisma.category.upsert({
      where: { name: 'Functional' },
      update: {},
      create: {
        name: 'Functional',
        slug: 'functional',
        description: 'Practical items and tools'
      }
    });

    // Sample products
    const products = [
      {
        name: 'Dragon Miniature',
        slug: 'dragon-miniature',
        description: 'Highly detailed dragon figurine perfect for tabletop gaming',
        price: 15.99,
        stockQuantity: 25,
        categoryId: miniatureCategory.id,
        material: 'PLA',
        printTime: '4 hours',
        difficulty: 'MEDIUM',
        isActive: true
      },
      {
        name: 'Decorative Vase',
        slug: 'decorative-vase',
        description: 'Modern geometric vase for home decoration',
        price: 24.99,
        stockQuantity: 15,
        categoryId: decorativeCategory.id,
        material: 'PLA',
        printTime: '6 hours',
        difficulty: 'EASY',
        isActive: true
      },
      {
        name: 'Phone Stand',
        slug: 'phone-stand',
        description: 'Adjustable phone stand for desk or nightstand',
        price: 12.99,
        stockQuantity: 50,
        categoryId: functionalCategory.id,
        material: 'PETG',
        printTime: '2 hours',
        difficulty: 'EASY',
        isActive: true
      },
      {
        name: 'Chess Set',
        slug: 'chess-set',
        description: 'Complete chess set with detailed pieces',
        price: 45.99,
        stockQuantity: 8,
        categoryId: miniatureCategory.id,
        material: 'PLA',
        printTime: '12 hours',
        difficulty: 'ADVANCED',
        isActive: true
      },
      {
        name: 'Desk Organizer',
        slug: 'desk-organizer',
        description: 'Multi-compartment desk organizer for office supplies',
        price: 18.99,
        stockQuantity: 30,
        categoryId: functionalCategory.id,
        material: 'PETG',
        printTime: '5 hours',
        difficulty: 'MEDIUM',
        isActive: true
      },
      {
        name: 'Lamp Shade',
        slug: 'lamp-shade',
        description: 'Geometric lamp shade with intricate patterns',
        price: 32.99,
        stockQuantity: 12,
        categoryId: decorativeCategory.id,
        material: 'PLA',
        printTime: '8 hours',
        difficulty: 'ADVANCED',
        isActive: true
      }
    ];

    // Create products
    for (const productData of products) {
      const existingProduct = await prisma.product.findFirst({
        where: { name: productData.name }
      });

      if (!existingProduct) {
        const product = await prisma.product.create({
          data: productData
        });
        
        // Create product images
        const imageUrl = `https://via.placeholder.com/400x400?text=${encodeURIComponent(productData.name)}`;
        await prisma.productImage.create({
          data: {
            productId: product.id,
            url: imageUrl,
            altText: productData.name,
            isMain: true,
            sortOrder: 0
          }
        });
        
        console.log(`✅ Created product: ${productData.name}`);
      } else {
        console.log(`⏭️  Product already exists: ${productData.name}`);
      }
    }

    console.log('🎉 Sample products seeded successfully!');
    
    // Show summary
    const totalProducts = await prisma.product.count();
    const totalCategories = await prisma.category.count();
    
    console.log(`📊 Database summary:`);
    console.log(`   - Products: ${totalProducts}`);
    console.log(`   - Categories: ${totalCategories}`);
    
  } catch (error) {
    console.error('❌ Failed to seed products:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

seedProducts();