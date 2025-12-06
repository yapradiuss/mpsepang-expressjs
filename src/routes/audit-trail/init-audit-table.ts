import { mysqlQuery } from '../../config/mysql';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Initialize the audit_trail table
 * Run this script to create the table if it doesn't exist
 */
export const initAuditTable = async () => {
  try {
    const sqlFile = path.join(__dirname, 'create-audit-table.sql');
    const sql = fs.readFileSync(sqlFile, 'utf-8');
    
    // Execute the SQL to create the table
    await mysqlQuery(sql);
    
    console.log('✅ Audit trail table initialized successfully');
    return true;
  } catch (error: any) {
    // If table already exists, that's okay
    if (error.code === 'ER_TABLE_EXISTS_ERROR' || error.message?.includes('already exists')) {
      console.log('ℹ️  Audit trail table already exists');
      return true;
    }
    console.error('❌ Error initializing audit trail table:', error);
    throw error;
  }
};

// If run directly, execute the initialization
if (require.main === module) {
  initAuditTable()
    .then(() => {
      console.log('✅ Done');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Failed:', error);
      process.exit(1);
    });
}

