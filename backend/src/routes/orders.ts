import express from 'express';
import { Request, Response } from 'express';
import { db } from '../config/database';
import { logger } from '../utils/logger';
import { authenticateToken, requireRole, validateRequest } from '../middleware';
import { orderSchemas, paramSchemas } from '../validation/schemas';

const router = express.Router();

// Helper function to format order response
const formatOrderResponse = (order: any) => {
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    userId: order.userId,
    status: order.status,
    paymentStatus: order.paymentStatus,
    paymentMethod: order.paymentMethod,
    subtotal: parseFloat(order.subtotal),
    shipping: parseFloat(order.shipping),
    tax: parseFloat(order.tax),
    discount: parseFloat(order.discount),
    total: parseFloat(order.total),
    currency: order.currency,
    notes: order.notes,
    trackingNumber: order.trackingNumber,
    estimatedDelivery: order.estimatedDelivery,
    shippedAt: order.shippedAt,
    deliveredAt: order.deliveredAt,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
    items: order.items?.map((item: any) => ({
      id: item.id,
      productId: item.productId,
      quantity: item.quantity,
      price: parseFloat(item.price),
      customization: item.customization,
      product: item.product ? {
        id: item.product.id,
        name: item.product.name,
        slug: item.product.slug,
        price: parseFloat(item.product.price),
        images: item.product.images
      } : undefined
    })) || [],
    shippingAddress: order.shippingAddress,
    user: order.user ? {
      id: order.user.id,
      firstName: order.user.firstName,
      lastName: order.user.lastName,
      email: order.user.email
    } : undefined
  };
};

// Generate unique order number
const generateOrderNumber = async (): Promise<string> => {
  const year = new Date().getFullYear();
  const count = await db.order.count() + 1;
  return `ORD-${year}-${String(count).padStart(6, '0')}`;
};

// POST /api/orders - Create new order
router.post('/', authenticateToken, validateRequest(orderSchemas.create), async (req: any, res: Response) => {
  try {
    const { items, shippingAddressId, paymentMethod, notes } = req.body;
    const userId = req.user.userId;

    logger.info('Creating new order', { userId, itemCount: items.length });

    // Verify shipping address belongs to user
    const shippingAddress = await db.address.findFirst({
      where: {
        id: shippingAddressId,
        userId: userId
      }
    });

    if (!shippingAddress) {
      return res.status(400).json({
        error: 'Invalid shipping address',
        message: 'Shipping address not found or does not belong to user'
      });
    }

    // Fetch products and calculate totals
    const productIds = items.map((item: any) => item.productId);
    const products = await db.product.findMany({
      where: {
        id: { in: productIds },
        isActive: true
      }
    });

    if (products.length !== productIds.length) {
      return res.status(400).json({
        error: 'Invalid products',
        message: 'One or more products not found or inactive'
      });
    }

    // Calculate order totals
    let subtotal = 0;
    const orderItems = items.map((item: any) => {
      const product = products.find(p => p.id === item.productId);
      if (!product) {
        throw new Error(`Product ${item.productId} not found`);
      }
      const itemTotal = parseFloat(product.price.toString()) * item.quantity;
      subtotal += itemTotal;
      return {
        productId: item.productId,
        quantity: item.quantity,
        price: product.price,
        customization: item.customization || null
      };
    });

    const shipping = subtotal > 100 ? 0 : 9.99; // Free shipping over $100
    const taxRate = 0.08; // 8% tax
    const tax = subtotal * taxRate;
    const total = subtotal + shipping + tax;

    // Generate order number
    const orderNumber = await generateOrderNumber();

    // Create order with items in a transaction
    const order = await db.$transaction(async (tx) => {
      const newOrder = await tx.order.create({
        data: {
          orderNumber,
          userId,
          status: 'PENDING',
          paymentStatus: 'PENDING',
          paymentMethod,
          subtotal,
          shipping,
          tax,
          total,
          notes,
          shippingAddressId,
          estimatedDelivery: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
          items: {
            create: orderItems
          }
        },
        include: {
          items: {
            include: {
              product: {
                include: {
                  images: true
                }
              }
            }
          },
          shippingAddress: true,
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true
            }
          }
        }
      });

      return newOrder;
    });

    logger.info('Order created successfully', { orderId: order.id, orderNumber: order.orderNumber });

    return res.status(201).json({
      message: 'Order created successfully',
      order: formatOrderResponse(order)
    });
  } catch (error) {
    logger.error('Order creation failed', { error: error instanceof Error ? error.message : String(error), userId: req.user?.userId });
    return res.status(500).json({ error: 'Failed to create order' });
  }
});

// GET /api/orders - Get user's orders
router.get('/', authenticateToken, validateRequest(orderSchemas.query, 'query'), async (req: any, res: Response) => {
  try {
    const { page, limit, status, paymentStatus, sortBy, sortOrder } = req.query;
    const userId = req.user.userId;

    logger.info('Fetching user orders', { userId, page, limit, status });

    // Build where clause
    const where: any = { userId };
    if (status) {
      where.status = status;
    }
    if (paymentStatus) {
      where.paymentStatus = paymentStatus;
    }

    // Calculate pagination
    const skip = (page - 1) * limit;

    // Build order by clause
    const orderBy: any = {};
    orderBy[sortBy] = sortOrder;

    // Fetch orders with pagination
    const [orders, totalCount] = await Promise.all([
      db.order.findMany({
        where,
        include: {
          items: {
            include: {
              product: {
                include: {
                  images: true
                }
              }
            }
          },
          shippingAddress: true
        },
        orderBy,
        skip,
        take: limit
      }),
      db.order.count({ where })
    ]);

    const totalPages = Math.ceil(totalCount / limit);

    return res.json({
      orders: orders.map(formatOrderResponse),
      pagination: {
        currentPage: page,
        totalPages,
        totalOrders: totalCount,
        hasNext: page < totalPages,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    logger.error('Failed to fetch user orders', { error: error instanceof Error ? error.message : String(error), userId: req.user?.userId });
    return res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

// GET /api/orders/:id - Get specific order
router.get('/:id', authenticateToken, validateRequest(paramSchemas.id, 'params'), async (req: any, res: Response) => {
  try {
    const orderId = parseInt(req.params.id);
    const userId = req.user.userId;
    const userRole = req.user.role;

    logger.info('Fetching order details', { orderId, userId });

    // Build where clause - user can only see their own orders unless admin
    const where: any = { id: orderId };
    if (userRole !== 'ADMIN') {
      where.userId = userId;
    }

    const order = await db.order.findFirst({
      where,
      include: {
        items: {
          include: {
            product: {
              include: {
                images: true
              }
            }
          }
        },
        shippingAddress: true,
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true
          }
        }
      }
    });
    
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    
    return res.json(formatOrderResponse(order));
  } catch (error) {
    logger.error('Failed to fetch order', { error: error instanceof Error ? error.message : String(error), orderId: req.params.id, userId: req.user?.userId });
    return res.status(500).json({ error: 'Failed to fetch order' });
  }
});

// PUT /api/orders/:id/status - Update order status (admin only)
router.put('/:id/status', authenticateToken, requireRole(['ADMIN']), validateRequest(orderSchemas.updateStatus), validateRequest(paramSchemas.id, 'params'), async (req: any, res: Response) => {
  try {
    const orderId = parseInt(req.params.id);
    const { status, trackingNumber, notes } = req.body;
    const userId = req.user.userId;

    logger.info('Updating order status', { orderId, status, userId });
    
    // Find the order
    const existingOrder = await db.order.findUnique({
      where: { id: orderId },
      include: {
        items: {
          include: {
            product: {
              include: {
                images: true
              }
            }
          }
        },
        shippingAddress: true,
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true
          }
        }
      }
    });
    
    if (!existingOrder) {
      return res.status(404).json({ error: 'Order not found' });
    }
    
    // Prepare update data
    const updateData: any = {
      status,
      updatedAt: new Date()
    };
    
    if (trackingNumber) {
      updateData.trackingNumber = trackingNumber;
    }
    
    if (notes) {
      updateData.notes = notes;
    }
    
    // Update payment status based on order status
    if (status === 'CONFIRMED') {
      updateData.paymentStatus = 'PAID';
    } else if (status === 'CANCELLED' || status === 'REFUNDED') {
      updateData.paymentStatus = 'REFUNDED';
    }
    
    // Set delivery timestamps
    if (status === 'SHIPPED' && !existingOrder.shippedAt) {
      updateData.shippedAt = new Date();
    }
    if (status === 'DELIVERED' && !existingOrder.deliveredAt) {
      updateData.deliveredAt = new Date();
    }
    
    // Update the order
    const updatedOrder = await db.order.update({
      where: { id: orderId },
      data: updateData,
      include: {
        items: {
          include: {
            product: {
              include: {
                images: true
              }
            }
          }
        },
        shippingAddress: true,
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true
          }
        }
      }
    });
    
    logger.info('Order status updated successfully', { orderId, newStatus: status });
    
    return res.json({
      message: 'Order status updated successfully',
      order: formatOrderResponse(updatedOrder)
    });
  } catch (error) {
    logger.error('Failed to update order status', { error: error instanceof Error ? error.message : String(error), orderId: req.params.id, userId: req.user?.userId });
    return res.status(500).json({ error: 'Failed to update order status' });
  }
});

// POST /api/orders/:id/cancel - Cancel order
router.post('/:id/cancel', authenticateToken, validateRequest(paramSchemas.id, 'params'), async (req: any, res: Response) => {
  try {
    const orderId = parseInt(req.params.id);
    const userId = req.user.userId;

    logger.info('Cancelling order', { orderId, userId });
    
    // Find the order and verify ownership
    const order = await db.order.findFirst({
      where: {
        id: orderId,
        userId: userId
      },
      include: {
        items: {
          include: {
            product: {
              include: {
                images: true
              }
            }
          }
        },
        shippingAddress: true,
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true
          }
        }
      }
    });
    
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    
    // Check if order can be cancelled
    const nonCancellableStatuses = ['SHIPPED', 'DELIVERED', 'CANCELLED', 'REFUNDED'];
    if (nonCancellableStatuses.includes(order.status)) {
      return res.status(400).json({ 
        error: 'Cannot cancel order',
        message: `Orders with status '${order.status}' cannot be cancelled`
      });
    }
    
    // Update order status to cancelled
    const cancelledOrder = await db.order.update({
      where: { id: orderId },
      data: {
        status: 'CANCELLED',
        paymentStatus: 'REFUNDED',
        updatedAt: new Date()
      },
      include: {
        items: {
          include: {
            product: {
              include: {
                images: true
              }
            }
          }
        },
        shippingAddress: true,
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true
          }
        }
      }
    });
    
    logger.info('Order cancelled successfully', { orderId });
    
    return res.json({
      message: 'Order cancelled successfully',
      order: formatOrderResponse(cancelledOrder)
    });
  } catch (error) {
    logger.error('Failed to cancel order', { error: error instanceof Error ? error.message : String(error), orderId: req.params.id, userId: req.user?.userId });
    return res.status(500).json({ error: 'Failed to cancel order' });
  }
});

// GET /api/orders/admin/all - Get all orders (admin only)
router.get('/admin/all', authenticateToken, requireRole(['ADMIN']), validateRequest(orderSchemas.query, 'query'), async (req: any, res: Response) => {
  try {
    const { page, limit, status, paymentStatus, sortBy, sortOrder } = req.query;
    const { userId } = req.query;
    const adminUserId = req.user.userId;

    logger.info('Admin fetching all orders', { adminUserId, page, limit, status, userId });
    
    // Build where clause
    const where: any = {};
    if (status) {
      where.status = status;
    }
    if (paymentStatus) {
      where.paymentStatus = paymentStatus;
    }
    if (userId) {
      where.userId = parseInt(userId as string);
    }
    
    // Calculate pagination
    const skip = (page - 1) * limit;

    // Build order by clause
    const orderBy: any = {};
    orderBy[sortBy] = sortOrder;
    
    // Fetch orders with pagination and stats
    const [orders, totalCount, stats] = await Promise.all([
      db.order.findMany({
        where,
        include: {
          items: {
            include: {
              product: {
                include: {
                  images: true
                }
              }
            }
          },
          shippingAddress: true,
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true
            }
          }
        },
        orderBy,
        skip,
        take: limit
      }),
      db.order.count({ where }),
      // Get stats
      db.order.aggregate({
        _count: {
          id: true
        },
        _sum: {
          total: true
        },
        where: {
          paymentStatus: 'PAID'
        }
      })
    ]);

    // Get additional stats
    const [pendingCount, deliveredCount] = await Promise.all([
      db.order.count({ where: { status: 'PENDING' } }),
      db.order.count({ where: { status: 'DELIVERED' } })
    ]);

    const totalPages = Math.ceil(totalCount / limit);

    return res.json({
      orders: orders.map(formatOrderResponse),
      pagination: {
        currentPage: page,
        totalPages,
        totalOrders: totalCount,
        hasNext: page < totalPages,
        hasPrev: page > 1
      },
      stats: {
        totalOrders: stats._count.id,
        pendingOrders: pendingCount,
        completedOrders: deliveredCount,
        totalRevenue: parseFloat(stats._sum.total?.toString() || '0')
      }
    });
  } catch (error) {
    logger.error('Failed to fetch admin orders', { error: error instanceof Error ? error.message : String(error), adminUserId: req.user?.userId });
    return res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

export default router;