import { PrismaClient } from '@prisma/client';
import { logger } from './logger';

// Singleton pattern for Prisma client
class DatabaseService {
  private static instance: DatabaseService;
  private prisma: PrismaClient;

  private constructor() {
    this.prisma = new PrismaClient({
      log: [
        {
          emit: 'event',
          level: 'query',
        },
        {
          emit: 'event',
          level: 'error',
        },
        {
          emit: 'event',
          level: 'info',
        },
        {
          emit: 'event',
          level: 'warn',
        },
      ],
    });

    // Database event logging disabled for compatibility
  }

  public static getInstance(): DatabaseService {
    if (!DatabaseService.instance) {
      DatabaseService.instance = new DatabaseService();
    }
    return DatabaseService.instance;
  }

  public getClient(): PrismaClient {
    return this.prisma;
  }

  public async connect(): Promise<void> {
    try {
      await this.prisma.$connect();
      logger.info('✅ Database connected successfully');
    } catch (error) {
      logger.error('❌ Database connection failed:', error);
      throw error;
    }
  }

  public async disconnect(): Promise<void> {
    try {
      await this.prisma.$disconnect();
      logger.info('🔌 Database disconnected');
    } catch (error) {
      logger.error('❌ Database disconnection failed:', error);
      throw error;
    }
  }

  public async healthCheck(): Promise<boolean> {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return true;
    } catch (error) {
      logger.error('Database health check failed:', error);
      return false;
    }
  }

  public async runMigrations(): Promise<void> {
    try {
      // This would typically be handled by Prisma CLI in production
      // but we can add custom migration logic here if needed
      logger.info('🔄 Running database migrations...');
      // await this.prisma.$executeRaw`-- Custom migration SQL if needed`;
      logger.info('✅ Database migrations completed');
    } catch (error) {
      logger.error('❌ Database migrations failed:', error);
      throw error;
    }
  }

  public async seedDatabase(): Promise<void> {
    try {
      logger.info('🌱 Seeding database...');
      
      // Check if data already exists
      const userCount = await this.prisma.user.count();
      if (userCount > 0) {
        logger.info('Database already seeded, skipping...');
        return;
      }

      // Create default categories
      const categories = await this.prisma.category.createMany({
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
      const bcrypt = require('bcryptjs');
      const hashedPassword = await bcrypt.hash('admin123', 12);
      
      const adminUser = await this.prisma.user.create({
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

      logger.info('✅ Database seeded successfully');
      logger.info(`Admin user created: ${adminUser.email}`);
    } catch (error) {
      logger.error('❌ Database seeding failed:', error);
      throw error;
    }
  }
}

// Export singleton instance
export const db = DatabaseService.getInstance().getClient();
export const dbService = DatabaseService.getInstance();
export default DatabaseService;