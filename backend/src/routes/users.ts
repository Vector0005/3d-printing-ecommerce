import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Request, Response } from 'express';
import { db } from '../config/database';
import { logger } from '../config/logger';
import { authenticateToken, requireRole, validateRequest } from '../middleware';
import { userSchemas } from '../validation/schemas';

const router = express.Router();

// Helper function to format user response
const formatUserResponse = (user: any) => {
  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    phone: user.phone,
    role: user.role,
    isVerified: user.isVerified,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    profile: user.profile || null
  };
};

// JWT Secret (should be in environment variables)
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Helper function to generate JWT token
const generateToken = (userId: number, email: string, role: string) => {
  return jwt.sign(
    { userId, email, role },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
};

// POST /api/users/register - Register new user
router.post('/register', validateRequest(userSchemas.register), async (req: Request, res: Response) => {
  try {
    const { email, password, firstName, lastName, phone } = req.body;

    // Check if user already exists
    const existingUser = await db.user.findUnique({
      where: { email: email.toLowerCase() }
    });
    
    if (existingUser) {
      return res.status(409).json({ 
        error: 'User already exists',
        message: 'An account with this email already exists'
      });
    }

    // Hash password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Create new user with profile in a transaction
    const newUser = await db.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email: email.toLowerCase(),
          password: hashedPassword,
          firstName,
          lastName,
          phone: phone || null,
          role: 'CUSTOMER',
          isVerified: false
        }
      });

      // Create user profile
      const profile = await tx.userProfile.create({
        data: {
          userId: user.id
        }
      });

      return { ...user, profile };
    });

    logger.info(`New user registered: ${newUser.email}`);

    // Generate token
    const token = generateToken(newUser.id, newUser.email, newUser.role);

    return res.status(201).json({
      message: 'User registered successfully',
      user: formatUserResponse(newUser),
      token
    });
  } catch (error) {
    logger.error('Registration error:', error);
    return res.status(500).json({ 
      error: 'Failed to register user',
      message: 'An error occurred during registration'
    });
  }
});

// POST /api/users/login - Login user
router.post('/login', validateRequest(userSchemas.login), async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    // Find user with profile
    const user = await db.user.findUnique({
      where: { email: email.toLowerCase() },
      include: {
        profile: true
      }
    });
    
    if (!user) {
      return res.status(401).json({ 
        error: 'Invalid credentials',
        message: 'Email or password is incorrect'
      });
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ 
        error: 'Invalid credentials',
        message: 'Email or password is incorrect'
      });
    }

    logger.info(`User logged in: ${user.email}`);

    // Generate token
    const token = generateToken(user.id, user.email, user.role);

    return res.json({
      message: 'Login successful',
      user: formatUserResponse(user),
      token
    });
  } catch (error) {
    logger.error('Login error:', error);
    return res.status(500).json({ 
      error: 'Failed to login',
      message: 'An error occurred during login'
    });
  }
});

// GET /api/users/profile - Get user profile (requires authentication)
router.get('/profile', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;
    
    const user = await db.user.findUnique({
      where: { id: userId },
      include: {
        profile: true
      }
    });

    if (!user) {
      return res.status(404).json({ 
        error: 'User not found',
        message: 'User profile could not be found'
      });
    }

    return res.json({
      message: 'Profile retrieved successfully',
      user: formatUserResponse(user)
    });
  } catch (error) {
    logger.error('Get profile error:', error);
    return res.status(500).json({ 
      error: 'Failed to get profile',
      message: 'An error occurred while retrieving profile'
    });
  }
});

// PUT /api/users/profile - Update user profile
router.put('/profile', authenticateToken, validateRequest(userSchemas.updateProfile), async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;
    const { firstName, lastName, phone } = req.body;

    // Update user basic info including phone
    const updatedUser = await db.user.update({
      where: { id: userId },
      data: {
        firstName,
        lastName,
        phone: phone || null
      },
      include: {
        profile: true
      }
    });

    logger.info(`Profile updated for user: ${updatedUser.email}`);

    return res.json({
      success: true,
      message: 'Profile updated successfully',
      data: formatUserResponse(updatedUser)
    });
  } catch (error) {
    logger.error('Update profile error:', error);
    return res.status(500).json({ 
      error: 'Failed to update profile',
      message: 'An error occurred while updating profile'
    });
  }
});

// POST /api/users/change-password - Change password
router.post('/change-password', authenticateToken, validateRequest(userSchemas.changePassword), async (req: Request, res: Response) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user?.userId;

    // Get user with current password
    const user = await db.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      return res.status(404).json({ 
        error: 'User not found',
        message: 'User account could not be found'
      });
    }

    // Verify current password
    const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password);
    if (!isCurrentPasswordValid) {
      return res.status(400).json({ 
        error: 'Invalid current password',
        message: 'The current password you entered is incorrect'
      });
    }

    // Hash new password
    const hashedNewPassword = await bcrypt.hash(newPassword, 10);
    
    // Update password
    await db.user.update({
      where: { id: userId },
      data: { password: hashedNewPassword }
    });

    logger.info(`Password changed for user: ${user.email}`);

    return res.json({ 
      message: 'Password changed successfully'
    });
  } catch (error) {
    logger.error('Change password error:', error);
    return res.status(500).json({ 
      error: 'Failed to change password',
      message: 'An error occurred while changing password'
    });
  }
});

// GET /api/users - Get all users (admin only)
router.get('/', authenticateToken, requireRole(['ADMIN']), async (req: Request, res: Response) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    // Build search filter
    const where = search ? {
      OR: [
        { firstName: { contains: String(search), mode: 'insensitive' as const } },
        { lastName: { contains: String(search), mode: 'insensitive' as const } },
        { email: { contains: String(search), mode: 'insensitive' as const } }
      ]
    } : {};

    // Get users with pagination
    const [users, total] = await Promise.all([
      db.user.findMany({
        where,
        include: {
          profile: true
        },
        skip,
        take: Number(limit),
        orderBy: { createdAt: 'desc' }
      }),
      db.user.count({ where })
    ]);

    const formattedUsers = users.map(user => formatUserResponse(user));

    return res.json({
      message: 'Users retrieved successfully',
      users: formattedUsers,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error) {
    logger.error('Get users error:', error);
    return res.status(500).json({ 
      error: 'Failed to get users',
      message: 'An error occurred while retrieving users'
    });
  }
});

export default router;