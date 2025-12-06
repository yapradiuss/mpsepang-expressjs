/**
 * Script to create a superadmin account with access to all pages
 * Run: ts-node src/routes/user-management/create-superadmin.ts
 */

import { auditMysqlQuery } from '../../config/mysql-audit';
import bcrypt from 'bcryptjs';

const SUPERADMIN_USERNAME = 'superadmin';
const SUPERADMIN_EMAIL = 'superadmin@mpsepang.gov.my';
const SUPERADMIN_PASSWORD = 'SuperAdmin@2024'; // Change this password!
const SUPERADMIN_FULL_NAME = 'Super Administrator';

async function createSuperAdmin() {
  try {
    console.log('🔐 Creating superadmin account...');

    // Hash password
    const passwordHash = await bcrypt.hash(SUPERADMIN_PASSWORD, 10);
    console.log('✅ Password hashed');

    // Check if superadmin already exists
    const checkQuery = `SELECT id FROM users WHERE username = ? OR email = ?`;
    const checkResult = await auditMysqlQuery(checkQuery, [SUPERADMIN_USERNAME, SUPERADMIN_EMAIL]);
    const existing = Array.isArray(checkResult.rows) ? checkResult.rows : [];

    if (existing.length > 0) {
      console.log('⚠️  Superadmin account already exists. Updating...');
      const userId = (existing[0] as any).id;

      // Update user
      await auditMysqlQuery(
        `UPDATE users SET password_hash = ?, role = 'admin', status = 'active', full_name = ? WHERE id = ?`,
        [passwordHash, SUPERADMIN_FULL_NAME, userId]
      );

      // Delete existing permissions
      await auditMysqlQuery('DELETE FROM user_page_permissions WHERE user_id = ?', [userId]);

      // Get all pages
      const pagesResult = await auditMysqlQuery('SELECT id FROM pages');
      const pages = Array.isArray(pagesResult.rows) ? pagesResult.rows : [];

      // Grant access to all pages
      for (const page of pages) {
        await auditMysqlQuery(
          'INSERT INTO user_page_permissions (user_id, page_id, granted_by) VALUES (?, ?, NULL)',
          [userId, (page as any).id]
        );
      }

      console.log(`✅ Superadmin account updated with access to ${pages.length} pages`);
      console.log(`   Username: ${SUPERADMIN_USERNAME}`);
      console.log(`   Email: ${SUPERADMIN_EMAIL}`);
      console.log(`   Password: ${SUPERADMIN_PASSWORD}`);
    } else {
      // Create new superadmin user
      const insertUserQuery = `
        INSERT INTO users (username, email, password_hash, full_name, role, status, created_by)
        VALUES (?, ?, ?, ?, 'admin', 'active', NULL)
      `;

      const userResult = await auditMysqlQuery(insertUserQuery, [
        SUPERADMIN_USERNAME,
        SUPERADMIN_EMAIL,
        passwordHash,
        SUPERADMIN_FULL_NAME,
      ]);

      const insertResult = userResult.rows as any;
      const userId = insertResult.insertId;
      console.log(`✅ Superadmin user created with ID: ${userId}`);

      // Get all pages
      const pagesResult = await auditMysqlQuery('SELECT id FROM pages');
      const pages = Array.isArray(pagesResult.rows) ? pagesResult.rows : [];

      // Grant access to all pages
      for (const page of pages) {
        await auditMysqlQuery(
          'INSERT INTO user_page_permissions (user_id, page_id, granted_by) VALUES (?, ?, NULL)',
          [userId, (page as any).id]
        );
      }

      console.log(`✅ Superadmin granted access to ${pages.length} pages`);
      console.log('');
      console.log('📋 Superadmin Account Details:');
      console.log(`   Username: ${SUPERADMIN_USERNAME}`);
      console.log(`   Email: ${SUPERADMIN_EMAIL}`);
      console.log(`   Password: ${SUPERADMIN_PASSWORD}`);
      console.log(`   Role: admin`);
      console.log(`   Status: active`);
      console.log(`   Pages: All (${pages.length} pages)`);
      console.log('');
      console.log('⚠️  IMPORTANT: Change the default password after first login!');
    }

    console.log('');
    console.log('✅ Done!');
  } catch (error: any) {
    console.error('❌ Error creating superadmin:', error);
    if (error.code === 'ER_NO_SUCH_TABLE') {
      console.error('');
      console.error('⚠️  Tables do not exist. Please create them first:');
      console.error('   mysql -u root -p mpsepangiocdb < src/routes/user-management/create-user-tables.sql');
    }
    process.exit(1);
  }
}

// Run if executed directly
if (require.main === module) {
  createSuperAdmin()
    .then(() => {
      process.exit(0);
    })
    .catch((error) => {
      console.error('Failed:', error);
      process.exit(1);
    });
}

export { createSuperAdmin };

