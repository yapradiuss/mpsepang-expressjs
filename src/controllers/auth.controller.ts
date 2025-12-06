/**
 * Authentication Controller
 * 
 * IMPORTANT: This system is completely independent and isolated.
 * - Uses dedicated database: mpsepangiocdb
 * - Uses separate MySQL connection (NOT mpod user)
 * - No dependencies on other systems (mpod, osd, etc.)
 */
import { Request, Response } from 'express';
import { auditMysqlQuery } from '../config/mysql-audit';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'mpsepang-ioc-secret-key-change-in-production';

/**
 * Login user
 * POST /api/auth/login
 */
export const login = async (req: Request, res: Response) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: 'Username and password are required',
      });
    }

    // Find user by username or email
    const userQuery = `
      SELECT 
        id,
        username,
        email,
        password_hash,
        full_name,
        role,
        status
      FROM users
      WHERE username = ? OR email = ?
    `;

    const userResult = await auditMysqlQuery(userQuery, [username, username]);
    const users = Array.isArray(userResult.rows) ? userResult.rows : [];

    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Invalid username or password',
      });
    }

    const user = users[0] as any;

    // Check if user is active
    if (user.status !== 'active') {
      return res.status(403).json({
        success: false,
        message: 'Account is inactive. Please contact administrator.',
      });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid username or password',
      });
    }

    // Update last login
    await auditMysqlQuery(
      'UPDATE users SET last_login = NOW() WHERE id = ?',
      [user.id]
    );

    // Get user's page permissions
    const permissionsQuery = `
      SELECT 
        p.page_path,
        p.page_name
      FROM user_page_permissions upp
      JOIN pages p ON upp.page_id = p.id
      WHERE upp.user_id = ?
    `;

    const permissionsResult = await auditMysqlQuery(permissionsQuery, [user.id]);
    const permissions = Array.isArray(permissionsResult.rows) ? permissionsResult.rows : [];

    // Generate JWT token
    const token = jwt.sign(
      {
        userId: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    // Remove password_hash from response
    const { password_hash, ...userWithoutPassword } = user;

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        ...userWithoutPassword,
        pages: permissions.map((p: any) => p.page_path),
      },
    });
  } catch (error: any) {
    console.error('Error during login:', error);
    res.status(500).json({
      success: false,
      message: 'Login failed',
      error: error.message,
    });
  }
};

/**
 * Verify token and get user info
 * GET /api/auth/me
 */
export const getCurrentUser = async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'No token provided',
      });
    }

    const token = authHeader.substring(7);

    try {
      const decoded = jwt.verify(token, JWT_SECRET) as any;

      // Get user from database
      const userQuery = `
        SELECT 
          id,
          username,
          email,
          full_name,
          role,
          status,
          last_login
        FROM users
        WHERE id = ? AND status = 'active'
      `;

      const userResult = await auditMysqlQuery(userQuery, [decoded.userId]);
      const users = Array.isArray(userResult.rows) ? userResult.rows : [];

      if (users.length === 0) {
        return res.status(401).json({
          success: false,
          message: 'User not found or inactive',
        });
      }

      const user = users[0] as any;

      // Get user's page permissions
      const permissionsQuery = `
        SELECT 
          p.page_path,
          p.page_name
        FROM user_page_permissions upp
        JOIN pages p ON upp.page_id = p.id
        WHERE upp.user_id = ?
      `;

      const permissionsResult = await auditMysqlQuery(permissionsQuery, [user.id]);
      const permissions = Array.isArray(permissionsResult.rows) ? permissionsResult.rows : [];

      res.json({
        success: true,
        user: {
          ...user,
          pages: permissions.map((p: any) => p.page_path),
        },
      });
    } catch (jwtError) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired token',
      });
    }
  } catch (error: any) {
    console.error('Error getting current user:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get user info',
      error: error.message,
    });
  }
};

/**
 * Logout (client-side token removal)
 * POST /api/auth/logout
 */
export const logout = async (req: Request, res: Response) => {
  try {
    // Log logout activity if user info is available
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      try {
        const decoded = jwt.verify(token, JWT_SECRET) as any;
        // Log activity would be done here if needed
      } catch (e) {
        // Token invalid, ignore
      }
    }

    res.json({
      success: true,
      message: 'Logout successful',
    });
  } catch (error: any) {
    console.error('Error during logout:', error);
    res.status(500).json({
      success: false,
      message: 'Logout failed',
      error: error.message,
    });
  }
};

