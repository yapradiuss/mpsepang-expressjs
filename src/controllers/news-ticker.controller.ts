/**
 * News Ticker Controller
 * 
 * Manages news ticker items for display on the dashboard.
 * Uses MariaDB (localhost) database: mpsepangiocdb
 */
import { Request, Response } from 'express';
import { auditMysqlQuery } from '../config/mysql-audit';

/**
 * Get all news ticker items
 * GET /api/news-ticker
 */
export const getAllNewsTicker = async (req: Request, res: Response) => {
  try {
    const { status, page = '1', limit = '100', sortBy = 'created_at', sortOrder = 'DESC' } = req.query;

    const pageNum = parseInt(page as string, 10);
    const limitNum = parseInt(limit as string, 10);
    const offset = (pageNum - 1) * limitNum;

    let query = `
      SELECT 
        nt.id,
        nt.title,
        nt.content,
        nt.status,
        nt.priority,
        nt.start_date,
        nt.end_date,
        nt.created_at,
        nt.updated_at,
        u.username as created_by_name
      FROM news_ticker nt
      LEFT JOIN users u ON nt.created_by = u.id
    `;

    const conditions: string[] = [];
    const params: any[] = [];

    if (status) {
      conditions.push('nt.status = ?');
      params.push(status);
    }

    if (conditions.length > 0) {
      query += ` WHERE ${conditions.join(' AND ')}`;
    }

    // Validate sortBy to prevent SQL injection
    const allowedSortColumns = ['id', 'title', 'status', 'priority', 'created_at', 'updated_at', 'start_date', 'end_date'];
    const sortColumn = allowedSortColumns.includes(sortBy as string) ? sortBy : 'created_at';
    const sortDirection = (sortOrder as string).toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    query += ` ORDER BY nt.${sortColumn} ${sortDirection} LIMIT ? OFFSET ?`;
    params.push(limitNum, offset);

    const result = await auditMysqlQuery(query, params);
    const newsItems = Array.isArray(result.rows) ? result.rows : [];

    // Get total count
    let countQuery = `SELECT COUNT(*) as total FROM news_ticker`;
    const countParams: any[] = [];
    if (conditions.length > 0) {
      countQuery += ` WHERE ${conditions.join(' AND ')}`;
      countParams.push(...params.slice(0, -2)); // Remove limit and offset params
    }
    const countResult = await auditMysqlQuery(countQuery, countParams);
    const total = Array.isArray(countResult.rows) && countResult.rows.length > 0 
      ? parseInt((countResult.rows[0] as any).total, 10) 
      : 0;

    res.json({
      success: true,
      data: newsItems,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error: any) {
    console.error('Error fetching news ticker:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch news ticker items',
      error: error.message,
    });
  }
};

/**
 * Get active news ticker items (for public display)
 * GET /api/news-ticker/active
 */
export const getActiveNewsTicker = async (req: Request, res: Response) => {
  try {
    const now = new Date().toISOString().slice(0, 19).replace('T', ' ');
    
    const query = `
      SELECT 
        id,
        title,
        content,
        priority,
        start_date,
        end_date,
        created_at
      FROM news_ticker
      WHERE status = 'active'
        AND (start_date IS NULL OR start_date <= ?)
        AND (end_date IS NULL OR end_date >= ?)
      ORDER BY priority DESC, created_at DESC
    `;

    const result = await auditMysqlQuery(query, [now, now]);
    const newsItems = Array.isArray(result.rows) ? result.rows : [];

    res.json({
      success: true,
      data: newsItems,
    });
  } catch (error: any) {
    console.error('Error fetching active news ticker:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch active news ticker items',
      error: error.message,
    });
  }
};

/**
 * Get single news ticker item by ID
 * GET /api/news-ticker/:id
 */
export const getNewsTickerById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const query = `
      SELECT 
        nt.id,
        nt.title,
        nt.content,
        nt.status,
        nt.priority,
        nt.start_date,
        nt.end_date,
        nt.created_at,
        nt.updated_at,
        u.username as created_by_name
      FROM news_ticker nt
      LEFT JOIN users u ON nt.created_by = u.id
      WHERE nt.id = ?
    `;

    const result = await auditMysqlQuery(query, [id]);
    const newsItems = Array.isArray(result.rows) ? result.rows : [];

    if (newsItems.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'News ticker item not found',
      });
    }

    res.json({
      success: true,
      data: newsItems[0],
    });
  } catch (error: any) {
    console.error('Error fetching news ticker item:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch news ticker item',
      error: error.message,
    });
  }
};

/**
 * Create new news ticker item
 * POST /api/news-ticker
 */
export const createNewsTicker = async (req: Request, res: Response) => {
  try {
    const {
      title,
      content,
      status = 'active',
      priority = 0,
      start_date,
      end_date,
      created_by,
    } = req.body;

    // Validate required fields
    if (!title || !content) {
      return res.status(400).json({
        success: false,
        message: 'Title and content are required',
      });
    }

    // Validate status
    if (!['active', 'inactive'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be either "active" or "inactive"',
      });
    }

    // Validate dates
    if (start_date && end_date && new Date(start_date) > new Date(end_date)) {
      return res.status(400).json({
        success: false,
        message: 'Start date must be before end date',
      });
    }

    const insertQuery = `
      INSERT INTO news_ticker (title, content, status, priority, start_date, end_date, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    const result = await auditMysqlQuery(insertQuery, [
      title,
      content,
      status,
      priority,
      start_date || null,
      end_date || null,
      created_by || null,
    ]);

    const insertResult = result.rows as any;
    const newsId = insertResult.insertId;

    res.status(201).json({
      success: true,
      message: 'News ticker item created successfully',
      data: { id: newsId },
    });
  } catch (error: any) {
    console.error('Error creating news ticker item:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create news ticker item',
      error: error.message,
    });
  }
};

/**
 * Update news ticker item
 * PUT /api/news-ticker/:id
 */
export const updateNewsTicker = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const {
      title,
      content,
      status,
      priority,
      start_date,
      end_date,
    } = req.body;

    // Check if news ticker item exists
    const checkQuery = `SELECT id FROM news_ticker WHERE id = ?`;
    const checkResult = await auditMysqlQuery(checkQuery, [id]);
    const existing = Array.isArray(checkResult.rows) ? checkResult.rows : [];

    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'News ticker item not found',
      });
    }

    // Build update query
    const updates: string[] = [];
    const params: any[] = [];

    if (title !== undefined) {
      updates.push('title = ?');
      params.push(title);
    }

    if (content !== undefined) {
      updates.push('content = ?');
      params.push(content);
    }

    if (status !== undefined) {
      if (!['active', 'inactive'].includes(status)) {
        return res.status(400).json({
          success: false,
          message: 'Status must be either "active" or "inactive"',
        });
      }
      updates.push('status = ?');
      params.push(status);
    }

    if (priority !== undefined) {
      updates.push('priority = ?');
      params.push(parseInt(priority, 10));
    }

    if (start_date !== undefined) {
      updates.push('start_date = ?');
      params.push(start_date || null);
    }

    if (end_date !== undefined) {
      updates.push('end_date = ?');
      params.push(end_date || null);
    }

    // Validate dates if both are being updated
    if (start_date !== undefined && end_date !== undefined) {
      const start = start_date ? new Date(start_date) : null;
      const end = end_date ? new Date(end_date) : null;
      if (start && end && start > end) {
        return res.status(400).json({
          success: false,
          message: 'Start date must be before end date',
        });
      }
    }

    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No fields to update',
      });
    }

    params.push(id);
    const updateQuery = `UPDATE news_ticker SET ${updates.join(', ')} WHERE id = ?`;
    await auditMysqlQuery(updateQuery, params);

    res.json({
      success: true,
      message: 'News ticker item updated successfully',
    });
  } catch (error: any) {
    console.error('Error updating news ticker item:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update news ticker item',
      error: error.message,
    });
  }
};

/**
 * Delete news ticker item
 * DELETE /api/news-ticker/:id
 */
export const deleteNewsTicker = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Check if news ticker item exists
    const checkQuery = `SELECT id FROM news_ticker WHERE id = ?`;
    const checkResult = await auditMysqlQuery(checkQuery, [id]);
    const existing = Array.isArray(checkResult.rows) ? checkResult.rows : [];

    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'News ticker item not found',
      });
    }

    // Delete news ticker item
    await auditMysqlQuery('DELETE FROM news_ticker WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'News ticker item deleted successfully',
    });
  } catch (error: any) {
    console.error('Error deleting news ticker item:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete news ticker item',
      error: error.message,
    });
  }
};

