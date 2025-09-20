import express from 'express';
import { Request, Response } from 'express';
import { dbService, db } from '../config/database';
import { logger } from '../config/logger';
import { authenticateToken, requireRole, validateRequest } from '../middleware';
import { productSchemas } from '../validation/schemas';

const router = express.Router();

// Helper function to generate slug from name
const generateSlug = (name: string): string => {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9 -]/g, '') // Remove special characters
    .replace(/\s+/g, '-') // Replace spaces with hyphens
    .replace(/-+/g, '-') // Replace multiple hyphens with single hyphen
    .trim()
    + '-' + Date.now(); // Add timestamp to ensure uniqueness
};

// Helper function to parse tags from JSON string
const parseTags = (tagsString: string | null): string[] => {
  if (!tagsString) return [];
  try {
    return JSON.parse(tagsString);
  } catch {
    return [];
  }
};

// Helper function to format product for response
const formatProduct = (product: any) => {
  return {
    ...product,
    price: parseFloat(product.price.toString()),
    comparePrice: product.comparePrice ? parseFloat(product.comparePrice.toString()) : null,
    tags: parseTags(product.tags),
    images: (product as any).images || [],
    category: product.category?.name || 'uncategorized'
  };
};

// GET /api/products/categories - Get all categories
router.get('/categories', async (req: Request, res: Response) => {
  try {
    const categories = await db.category.findMany({
      select: {
        id: true,
        name: true,
        description: true
      },
      orderBy: {
        name: 'asc'
      }
    });

    logger.info('Categories fetched successfully', { count: categories.length });
    
    res.json({
      success: true,
      data: categories
    });
  } catch (error) {
    logger.error('Failed to fetch categories:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to fetch categories' 
    });
  }
});

// GET /api/products - Get all products with filtering and pagination
router.get('/', validateRequest(productSchemas.query), async (req: Request, res: Response) => {
  try {
    const { 
      category, 
      material, 
      minPrice, 
      maxPrice, 
      search, 
      sortBy = 'name', 
      sortOrder = 'asc',
      page = 1, 
      limit = 12 
    } = req.query;

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    // Build where clause for filtering
    const where: any = {
      isActive: true
    };

    if (category) {
      where.category = {
        name: {
          equals: category as string,
          mode: 'insensitive'
        }
      };
    }

    if (material) {
      where.material = {
        equals: material as string,
        mode: 'insensitive'
      };
    }

    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = parseFloat(minPrice as string);
      if (maxPrice) where.price.lte = parseFloat(maxPrice as string);
    }

    if (search) {
      const searchTerm = search as string;
      where.OR = [
        { name: { contains: searchTerm, mode: 'insensitive' } },
        { description: { contains: searchTerm, mode: 'insensitive' } },
        { shortDesc: { contains: searchTerm, mode: 'insensitive' } }
      ];
    }

    // Build orderBy clause
    const orderBy: any = {};
    if (sortBy === 'price' || sortBy === 'createdAt' || sortBy === 'name') {
      orderBy[sortBy] = sortOrder;
    } else {
      orderBy.name = 'asc';
    }

    // Get products with pagination
    const [products, totalCount, categories, materials, priceStats] = await Promise.all([
      db.product.findMany({
        where,
        include: {
          category: true,
          images: true,
          reviews: {
            select: {
              rating: true
            }
          }
        },
        orderBy,
        skip,
        take: limitNum
      }),
      db.product.count({ where }),
      db.category.findMany({
        select: { name: true }
      }),
      db.product.findMany({
        select: { material: true },
        distinct: ['material'],
        where: { isActive: true }
      }),
      db.product.aggregate({
        where: { isActive: true },
        _min: { price: true },
        _max: { price: true }
      })
    ]);

    // Format products for response
    const formattedProducts = products.map(product => {
      const productWithReviews = product as any;
      const avgRating = productWithReviews.reviews?.length > 0 
        ? productWithReviews.reviews.reduce((sum: number, review: any) => sum + review.rating, 0) / productWithReviews.reviews.length
        : 0;
      
      return {
        ...formatProduct(product),
        rating: Math.round(avgRating * 10) / 10,
        reviewCount: productWithReviews.reviews?.length || 0,
        images: (product as any).images?.map((img: any) => img.url) || []
      };
    });

    logger.info('Products fetched successfully', {
      count: products.length,
      totalCount,
      filters: { category, material, minPrice, maxPrice, search }
    });

    res.json({
      products: formattedProducts,
      pagination: {
        currentPage: pageNum,
        totalPages: Math.ceil(totalCount / limitNum),
        totalProducts: totalCount,
        hasNext: skip + limitNum < totalCount,
        hasPrev: pageNum > 1
      },
      filters: {
        categories: categories.map(c => c.name),
        materials: materials.map(m => m.material),
        priceRange: {
          min: priceStats._min.price ? parseFloat(priceStats._min.price.toString()) : 0,
          max: priceStats._max.price ? parseFloat(priceStats._max.price.toString()) : 0
        }
      }
    });
  } catch (error) {
    logger.error('Failed to fetch products:', error);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

// GET /api/products/:id - Get single product
router.get('/:id', validateRequest(productSchemas.params, 'params'), async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const productId = parseInt(id);
    
    if (isNaN(productId)) {
      return res.status(400).json({ error: 'Invalid product ID' });
    }
    
    const product = await db.product.findFirst({
      where: {
        id: productId,
        isActive: true
      },
      include: {
        category: true,
        images: true,
        reviews: {
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true
              }
            }
          },
          orderBy: {
            createdAt: 'desc'
          }
        }
      }
    });
    
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Get related products (same category, excluding current product)
    const relatedProducts = await db.product.findMany({
      where: {
        categoryId: product.categoryId,
        id: { not: productId },
        isActive: true
      },
      include: {
        category: true,
        images: true,
        reviews: {
          select: {
            rating: true
          }
        }
      },
      take: 4
    });

    // Calculate average rating
    const productWithReviews = product as any;
    const avgRating = productWithReviews.reviews?.length > 0 
      ? productWithReviews.reviews.reduce((sum: number, review: any) => sum + review.rating, 0) / productWithReviews.reviews.length
      : 0;

    // Format product for response
    const formattedProduct = {
      ...formatProduct(product),
      rating: Math.round(avgRating * 10) / 10,
      reviewCount: productWithReviews.reviews?.length || 0,
      images: (product as any).images?.map((img: any) => img.url) || [],
      reviews: productWithReviews.reviews?.map((review: any) => ({
        id: review.id,
        rating: review.rating,
        comment: review.comment,
        createdAt: review.createdAt,
        user: {
          name: `${review.user.firstName} ${review.user.lastName}`
        }
      })) || []
    };

    // Format related products
    const formattedRelatedProducts = relatedProducts.map(relatedProduct => {
      const relatedProductWithReviews = relatedProduct as any;
      const relatedAvgRating = relatedProductWithReviews.reviews?.length > 0 
        ? relatedProductWithReviews.reviews.reduce((sum: number, review: any) => sum + review.rating, 0) / relatedProductWithReviews.reviews.length
        : 0;
      
      return {
        ...formatProduct(relatedProduct),
        rating: Math.round(relatedAvgRating * 10) / 10,
        reviewCount: relatedProductWithReviews.reviews?.length || 0,
        images: (relatedProduct as any).images?.map((img: any) => img.url) || []
      };
    });

    logger.info('Product fetched successfully', { productId: id });

    res.json({
      product: formattedProduct,
      relatedProducts: formattedRelatedProducts
    });
  } catch (error) {
    logger.error('Failed to fetch product:', error);
    res.status(500).json({ error: 'Failed to fetch product' });
  }
});

// POST /api/products - Create new product (admin only)
router.post('/', authenticateToken, requireRole(['ADMIN']), validateRequest(productSchemas.create), async (req: Request, res: Response) => {
  try {
    const {
      name,
      description,
      shortDesc,
      price,
      material,
      categoryId,
      tags,
      specifications,
      images,
      stockQuantity,
      printTime,
      difficulty,
      dimensions
    } = req.body;

    // Check if category exists
    const parsedCategoryId = parseInt(categoryId);
    if (isNaN(parsedCategoryId)) {
      return res.status(400).json({ error: 'Invalid category ID' });
    }
    
    const category = await db.category.findUnique({
      where: { id: parsedCategoryId }
    });

    if (!category) {
      return res.status(400).json({ error: 'Category not found' });
    }

    // Create product with transaction to ensure data consistency
    const product = await db.$transaction(async (prisma: any) => {
      // Create the product
      const newProduct = await prisma.product.create({
        data: {
          name,
          slug: generateSlug(name),
          description,
          shortDesc,
          price,
          material,
          categoryId: parsedCategoryId,
          tags: tags ? JSON.stringify(tags) : null,
          stockQuantity: stockQuantity || 0,
          printTime,
          difficulty,
          dimensions: dimensions ? JSON.stringify(dimensions) : null,
          isActive: true
        },
        include: {
          category: true
        }
      });

      // Create product images if provided
      if (images && images.length > 0) {
        await prisma.productImage.createMany({
          data: images.map((url: string, index: number) => ({
            productId: newProduct.id,
            url,
            isPrimary: index === 0
          }))
        });
      }

      return newProduct;
    });

    // Fetch the complete product with images
    const completeProduct = await db.product.findUnique({
      where: { id: product.id },
      include: {
        category: true,
        images: true
      }
    });

    const formattedProduct = {
      ...formatProduct(completeProduct!),
      images: (completeProduct as any)!.images?.map((img: any) => img.url) || []
    };

    logger.info('Product created successfully', { productId: product.id, name });

    res.status(201).json(formattedProduct);
  } catch (error) {
    logger.error('Failed to create product:', error);
    res.status(500).json({ error: 'Failed to create product' });
  }
});

// PUT /api/products/:id - Update product (admin only)
router.put('/:id', authenticateToken, requireRole(['ADMIN']), validateRequest(productSchemas.params, 'params'), validateRequest(productSchemas.update), async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const productId = parseInt(id);
    
    if (isNaN(productId)) {
      return res.status(400).json({ error: 'Invalid product ID' });
    }
    const {
      name,
      description,
      shortDesc,
      price,
      material,
      categoryId,
      tags,
      specifications,
      images,
      stock,
      dimensions,
      isActive
    } = req.body;

    // Check if product exists
    const existingProduct = await db.product.findUnique({
      where: { id: productId },
      include: { images: true }
    });

    if (!existingProduct) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Check if category exists (if categoryId is being updated)
    if (categoryId && categoryId !== existingProduct.categoryId) {
      const parsedCategoryId = parseInt(categoryId);
      if (isNaN(parsedCategoryId)) {
        return res.status(400).json({ error: 'Invalid category ID' });
      }
      
      const category = await db.category.findUnique({
        where: { id: parsedCategoryId }
      });

      if (!category) {
        return res.status(400).json({ error: 'Invalid category ID' });
      }
    }

    // Update product with transaction
    const updatedProduct = await db.$transaction(async (prisma: any) => {
      // Update the product
        const product = await prisma.product.update({
          where: { id: productId },
        data: {
          ...(name && { name }),
          ...(description && { description }),
          ...(shortDesc && { shortDesc }),
          ...(price && { price }),
          ...(material && { material }),
          ...(categoryId && { categoryId: parseInt(categoryId) }),
          ...(tags && { tags: JSON.stringify(tags) }),
          ...(specifications && { specifications: JSON.stringify(specifications) }),
          ...(stock !== undefined && { stock }),
          ...(dimensions && { dimensions: JSON.stringify(dimensions) }),
          ...(isActive !== undefined && { isActive }),
          updatedAt: new Date()
        },
        include: {
          category: true
        }
      });

      // Update images if provided
      if (images && images.length > 0) {
        // Delete existing images
        await prisma.productImage.deleteMany({
          where: { productId }
        });

        // Create new images
        await prisma.productImage.createMany({
          data: images.map((url: string, index: number) => ({
            productId,
            url,
            isPrimary: index === 0
          }))
        });
      }

      return product;
    });

    // Fetch the complete updated product with images
    const completeProduct = await db.product.findUnique({
      where: { id: productId },
      include: {
        category: true,
        images: true
      }
    });

    const formattedProduct = {
      ...formatProduct(completeProduct!),
      images: (completeProduct as any)!.images?.map((img: any) => img.url) || []
    };

    logger.info('Product updated successfully', { productId });

    res.json(formattedProduct);
  } catch (error) {
    logger.error('Failed to update product:', error);
    res.status(500).json({ error: 'Failed to update product' });
  }
});

// DELETE /api/products/:id - Delete product (admin only)
router.delete('/:id', authenticateToken, requireRole(['ADMIN']), validateRequest(productSchemas.params, 'params'), async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const productId = parseInt(id);
    
    if (isNaN(productId)) {
      return res.status(400).json({ error: 'Invalid product ID' });
    }
    
    // Check if product exists
    const existingProduct = await db.product.findUnique({
      where: { id: productId }
    });
    
    if (!existingProduct) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Soft delete - set isActive to false instead of hard delete
    // This preserves data integrity for existing orders
    await db.product.update({
      where: { id: productId },
      data: {
        isActive: false,
        updatedAt: new Date()
      }
    });

    logger.info('Product deleted successfully', { productId });
    
    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    logger.error('Failed to delete product:', error);
    res.status(500).json({ error: 'Failed to delete product' });
  }
});

export default router;