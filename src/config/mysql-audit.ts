/**
 * Audit Trail MySQL Configuration
 * 
 * IMPORTANT: This is a SEPARATE, INDEPENDENT MySQL connection pool
 * specifically for the audit trail system. It does NOT use the mpod user
 * or any shared database connections.
 * 
 * This ensures complete isolation from mpod/osd systems.
 */
import mysql, { Pool, PoolOptions } from 'mysql2/promise';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Get MySQL database configuration for audit trail
// Uses separate environment variables to avoid conflicts with mpod system
// Also checks MARIADB_* variables since MariaDB is being used
const getAuditMySQLConfig = (): PoolOptions => {
  const config: PoolOptions = {
    // Check AUDIT_* first, then MARIADB_*, then MYSQL_*, then defaults
    host: process.env.AUDIT_MYSQL_HOST || process.env.AUDIT_MARIADB_HOST || 
          process.env.MARIADB_HOST || process.env.MYSQL_HOST || 'localhost',
    port: parseInt(
      process.env.AUDIT_MYSQL_PORT || process.env.AUDIT_MARIADB_PORT || 
      process.env.MARIADB_PORT || process.env.MYSQL_PORT || '3306', 
      10
    ),
    database: process.env.AUDIT_MYSQL_DATABASE || process.env.AUDIT_MARIADB_DATABASE || 
              process.env.MARIADB_DATABASE || 'mpsepangiocdb',
    // IMPORTANT: Use root or dedicated audit user, NOT mpod user
    // Check for AUDIT_* first to ensure we don't use mpod user
    user: process.env.AUDIT_MYSQL_USER || process.env.AUDIT_MARIADB_USER || 
          process.env.MARIADB_USER || 'root',
    // Password: Check AUDIT_* first, then MARIADB_*, but don't fallback to MYSQL_PASSWORD
    // to avoid accidentally using mpod password
    password: process.env.AUDIT_MYSQL_PASSWORD || process.env.AUDIT_MARIADB_PASSWORD || 
              process.env.MARIADB_PASSWORD || '',
  };

  // Set default connection timeout to 30 seconds (30000ms) if not specified
  if (process.env.AUDIT_MYSQL_CONNECT_TIMEOUT) {
    config.connectTimeout = parseInt(process.env.AUDIT_MYSQL_CONNECT_TIMEOUT, 10);
  } else if (process.env.MYSQL_CONNECT_TIMEOUT) {
    config.connectTimeout = parseInt(process.env.MYSQL_CONNECT_TIMEOUT, 10);
  } else {
    config.connectTimeout = 30000; // 30 seconds default
  }

  // Optional pool settings
  if (process.env.AUDIT_MYSQL_CONNECTION_LIMIT) {
    config.connectionLimit = parseInt(process.env.AUDIT_MYSQL_CONNECTION_LIMIT, 10);
  } else if (process.env.MYSQL_CONNECTION_LIMIT) {
    config.connectionLimit = parseInt(process.env.MYSQL_CONNECTION_LIMIT, 10);
  }
  
  if (process.env.AUDIT_MYSQL_QUEUE_LIMIT) {
    config.queueLimit = parseInt(process.env.AUDIT_MYSQL_QUEUE_LIMIT, 10);
  } else if (process.env.MYSQL_QUEUE_LIMIT) {
    config.queueLimit = parseInt(process.env.MYSQL_QUEUE_LIMIT, 10);
  }
  
  if (process.env.AUDIT_MYSQL_SSL === 'true' || process.env.MYSQL_SSL === 'true') {
    config.ssl = {};
  }

  return config;
};

// Create SEPARATE MySQL connection pool for audit trail
const auditMysqlPool = mysql.createPool(getAuditMySQLConfig());

// Test audit trail MySQL connection
auditMysqlPool.getConnection()
  .then((connection) => {
    const config = getAuditMySQLConfig();
    console.log(`✅ Connected to Audit Trail MySQL database: ${config.database}@${config.host}:${config.port} as ${config.user}`);
    connection.release();
  })
  .catch((err: any) => {
    const config = getAuditMySQLConfig();
    console.error('❌ Error connecting to Audit Trail MySQL database:', err.message);
    console.error('   Connection details:', {
      host: config.host,
      port: config.port,
      database: config.database,
      user: config.user,
      connectTimeout: config.connectTimeout,
    });
    console.error('   Error code:', err.code);
    console.error('   Troubleshooting tips:');
    console.error('   1. Check if MySQL/MariaDB server is running');
    console.error('   2. Verify AUDIT_MYSQL_* or MARIADB_* variables in .env file');
    console.error('   3. Check firewall settings');
    console.error('   4. Try increasing AUDIT_MYSQL_CONNECT_TIMEOUT in .env (default: 30000ms)');
  });

// Helper function to execute queries for audit trail
export const auditMysqlQuery = async (text: string, params?: any[]) => {
  const start = Date.now();
  try {
    const [rows, fields] = await auditMysqlPool.execute(text, params);
    const duration = Date.now() - start;
    console.log('Executed Audit Trail MySQL query', { text, duration, rows: Array.isArray(rows) ? rows.length : 0 });
    return { rows, fields };
  } catch (error) {
    console.error('Audit Trail MySQL query error', { text, error });
    throw error;
  }
};

// Helper function to get a connection from the audit pool (for transactions)
export const getAuditMySQLConnection = async () => {
  return await auditMysqlPool.getConnection();
};

// Export the pool for advanced usage
export { auditMysqlPool };

// Export default pool
export default auditMysqlPool;

