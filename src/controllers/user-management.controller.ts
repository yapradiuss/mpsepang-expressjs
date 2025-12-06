/**
 * User Management Controller
 * 
 * IMPORTANT: This system is completely independent and isolated.
 * - Uses dedicated database: mpsepangiocdb
 * - Uses separate MySQL connection (NOT mpod user)
 * - No dependencies on other systems (mpod, osd, etc.)
 * 
 * This system manages users and their page access permissions.
 */
import { Request, Response } from 'express';
import { auditMysqlQuery } from '../config/mysql-audit';
import bcrypt from 'bcryptjs';

/**
 * Get all users
 * GET /api/user-management/users
 */
export const getUsers = async (req: Request, res: Response) => {
  try {
    const { search, role, status } = req.query;

    let query = `
      SELECT 
        u.id,
        u.username,
        u.email,
        u.full_name,
        u.role,
        u.status,
        u.created_at,
        u.updated_at,
        u.last_login,
        creator.username as created_by_name,
        COUNT(upp.page_id) as page_count
      FROM users u
      LEFT JOIN users creator ON u.created_by = creator.id
      LEFT JOIN user_page_permissions upp ON u.id = upp.user_id
    `;

    const conditions: string[] = [];
    const params: any[] = [];

    if (search) {
      conditions.push(`(u.username LIKE ? OR u.email LIKE ? OR u.full_name LIKE ?)`);
      const searchPattern = `%${search}%`;
      params.push(searchPattern, searchPattern, searchPattern);
    }

    if (role) {
      conditions.push('u.role = ?');
      params.push(role);
    }

    if (status) {
      conditions.push('u.status = ?');
      params.push(status);
    }

    if (conditions.length > 0) {
      query += ` WHERE ${conditions.join(' AND ')}`;
    }

    query += ` GROUP BY u.id ORDER BY u.created_at DESC`;

    const result = await auditMysqlQuery(query, params);
    const users = Array.isArray(result.rows) ? result.rows : [];

    // Remove password_hash from response
    const sanitizedUsers = users.map((user: any) => {
      const { password_hash, ...rest } = user;
      return rest;
    });

    res.json({
      success: true,
      data: sanitizedUsers,
    });
  } catch (error: any) {
    console.error('Error fetching users:', error);
    
    // Check for common database errors
    if (error.code === 'ER_NO_SUCH_TABLE') {
      return res.status(500).json({
        success: false,
        message: 'Users table does not exist. Please create it first.',
        error: error.message,
        hint: 'Run: mysql -u root -p mpsepangiocdb < src/routes/user-management/create-user-tables.sql',
      });
    }
    
    if (error.code === 'ER_BAD_DB_ERROR') {
      return res.status(500).json({
        success: false,
        message: 'Database does not exist. Please create the database first.',
        error: error.message,
        hint: 'Run: mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS mpsepangiocdb;"',
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Failed to fetch users',
      error: error.message,
      code: error.code,
    });
  }
};

/**
 * Get single user by ID
 * GET /api/user-management/users/:id
 */
export const getUserById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const userQuery = `
      SELECT 
        u.id,
        u.username,
        u.email,
        u.full_name,
        u.role,
        u.status,
        u.created_at,
        u.updated_at,
        u.last_login,
        creator.username as created_by_name
      FROM users u
      LEFT JOIN users creator ON u.created_by = creator.id
      WHERE u.id = ?
    `;

    const userResult = await auditMysqlQuery(userQuery, [id]);
    const users = Array.isArray(userResult.rows) ? userResult.rows : [];

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Get user's page permissions
    const permissionsQuery = `
      SELECT 
        p.id,
        p.page_path,
        p.page_name,
        p.page_group,
        p.description,
        p.icon
      FROM user_page_permissions upp
      JOIN pages p ON upp.page_id = p.id
      WHERE upp.user_id = ?
      ORDER BY p.page_group, p.page_name
    `;

    const permissionsResult = await auditMysqlQuery(permissionsQuery, [id]);
    const permissions = Array.isArray(permissionsResult.rows) ? permissionsResult.rows : [];

    const user = users[0] as any;
    user.pages = permissions;

    res.json({
      success: true,
      data: user,
    });
  } catch (error: any) {
    console.error('Error fetching user:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user',
      error: error.message,
    });
  }
};

/**
 * Create new user
 * POST /api/user-management/users
 */
export const createUser = async (req: Request, res: Response) => {
  try {
    const {
      username,
      email,
      password,
      full_name,
      role = 'user',
      status = 'active',
      page_ids = [],
      created_by,
    } = req.body;

    // Validate required fields
    if (!username || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Username, email, and password are required',
      });
    }

    // Check if username or email already exists
    const checkQuery = `SELECT id FROM users WHERE username = ? OR email = ?`;
    const checkResult = await auditMysqlQuery(checkQuery, [username, email]);
    const existing = Array.isArray(checkResult.rows) ? checkResult.rows : [];

    if (existing.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Username or email already exists',
      });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Insert user
    const insertUserQuery = `
      INSERT INTO users (username, email, password_hash, full_name, role, status, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    const userResult = await auditMysqlQuery(insertUserQuery, [
      username,
      email,
      passwordHash,
      full_name || null,
      role,
      status,
      created_by || null,
    ]);

    const insertResult = userResult.rows as any;
    const userId = insertResult.insertId;

    // Add page permissions if provided
    if (Array.isArray(page_ids) && page_ids.length > 0) {
      // Insert permissions one by one to avoid SQL injection and ensure proper formatting
      for (const pageId of page_ids) {
        const permissionQuery = `
          INSERT INTO user_page_permissions (user_id, page_id, granted_by)
          VALUES (?, ?, ?)
        `;
        await auditMysqlQuery(permissionQuery, [userId, pageId, created_by || null]);
      }
    }

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: {
        id: userId,
        username,
        email,
      },
    });
  } catch (error: any) {
    console.error('Error creating user:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create user',
      error: error.message,
    });
  }
};

/**
 * Update user
 * PUT /api/user-management/users/:id
 */
export const updateUser = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const {
      username,
      email,
      password,
      full_name,
      role,
      status,
      page_ids,
    } = req.body;

    // Check if user exists
    const checkQuery = `SELECT id FROM users WHERE id = ?`;
    const checkResult = await auditMysqlQuery(checkQuery, [id]);
    const existing = Array.isArray(checkResult.rows) ? checkResult.rows : [];

    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Build update query
    const updates: string[] = [];
    const params: any[] = [];

    if (username) {
      // Check if username is already taken by another user
      const usernameCheck = await auditMysqlQuery(
        'SELECT id FROM users WHERE username = ? AND id != ?',
        [username, id]
      );
      if (Array.isArray(usernameCheck.rows) && usernameCheck.rows.length > 0) {
        return res.status(400).json({
          success: false,
          message: 'Username already exists',
        });
      }
      updates.push('username = ?');
      params.push(username);
    }

    if (email) {
      // Check if email is already taken by another user
      const emailCheck = await auditMysqlQuery(
        'SELECT id FROM users WHERE email = ? AND id != ?',
        [email, id]
      );
      if (Array.isArray(emailCheck.rows) && emailCheck.rows.length > 0) {
        return res.status(400).json({
          success: false,
          message: 'Email already exists',
        });
      }
      updates.push('email = ?');
      params.push(email);
    }

    if (password) {
      const passwordHash = await bcrypt.hash(password, 10);
      updates.push('password_hash = ?');
      params.push(passwordHash);
    }

    if (full_name !== undefined) {
      updates.push('full_name = ?');
      params.push(full_name || null);
    }

    if (role) {
      updates.push('role = ?');
      params.push(role);
    }

    if (status) {
      updates.push('status = ?');
      params.push(status);
    }

    if (updates.length > 0) {
      params.push(id);
      const updateQuery = `UPDATE users SET ${updates.join(', ')} WHERE id = ?`;
      await auditMysqlQuery(updateQuery, params);
    }

    // Update page permissions if provided
    if (Array.isArray(page_ids)) {
      // Delete existing permissions
      await auditMysqlQuery('DELETE FROM user_page_permissions WHERE user_id = ?', [id]);

      // Add new permissions
      if (page_ids.length > 0) {
        // Insert permissions one by one to avoid SQL injection and ensure proper formatting
        for (const pageId of page_ids) {
          const permissionQuery = `
            INSERT INTO user_page_permissions (user_id, page_id, granted_by)
            VALUES (?, ?, ?)
          `;
          await auditMysqlQuery(permissionQuery, [id, pageId, null]);
        }
      }
    }

    res.json({
      success: true,
      message: 'User updated successfully',
    });
  } catch (error: any) {
    console.error('Error updating user:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update user',
      error: error.message,
    });
  }
};

/**
 * Delete user
 * DELETE /api/user-management/users/:id
 */
export const deleteUser = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Check if user exists
    const checkQuery = `SELECT id FROM users WHERE id = ?`;
    const checkResult = await auditMysqlQuery(checkQuery, [id]);
    const existing = Array.isArray(checkResult.rows) ? checkResult.rows : [];

    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Delete user (cascade will delete permissions)
    await auditMysqlQuery('DELETE FROM users WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'User deleted successfully',
    });
  } catch (error: any) {
    console.error('Error deleting user:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete user',
      error: error.message,
    });
  }
};

/**
 * Get all available pages
 * GET /api/user-management/pages
 */
export const getPages = async (req: Request, res: Response) => {
  try {
    const query = `
      SELECT 
        id,
        page_path,
        page_name,
        page_group,
        description,
        icon
      FROM pages
      ORDER BY page_group, page_name
    `;

    const result = await auditMysqlQuery(query);
    const pages = Array.isArray(result.rows) ? result.rows : [];

    res.json({
      success: true,
      data: pages,
    });
  } catch (error: any) {
    console.error('Error fetching pages:', error);
    
    // Check for common database errors
    if (error.code === 'ER_NO_SUCH_TABLE') {
      return res.status(500).json({
        success: false,
        message: 'Pages table does not exist. Please create it first.',
        error: error.message,
        hint: 'Run: mysql -u root -p mpsepangiocdb < src/routes/user-management/create-user-tables.sql',
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Failed to fetch pages',
      error: error.message,
      code: error.code,
    });
  }
};

