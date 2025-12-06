import mysql, { Pool, PoolOptions } from 'mysql2/promise';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Get MySQL database configuration from environment variables
const getMySQLConfig = (): PoolOptions => {
  const config: PoolOptions = {
    host: process.env.MYSQL_HOST || 'localhost',
    port: parseInt(process.env.MYSQL_PORT || '3306', 10),
    database: process.env.MYSQL_DATABASE || 'mpsepangiocdb',
    user: process.env.MYSQL_USER || 'root',
    password: process.env.MYSQL_PASSWORD || '',
    // Set default connection timeout to 30 seconds (30000ms) if not specified
    connectTimeout: process.env.MYSQL_CONNECT_TIMEOUT 
      ? parseInt(process.env.MYSQL_CONNECT_TIMEOUT, 10) 
      : 30000, // 30 seconds default
  };

  // Optional pool settings
  if (process.env.MYSQL_CONNECTION_LIMIT) {
    config.connectionLimit = parseInt(process.env.MYSQL_CONNECTION_LIMIT, 10);
  }
  if (process.env.MYSQL_QUEUE_LIMIT) {
    config.queueLimit = parseInt(process.env.MYSQL_QUEUE_LIMIT, 10);
  }
  if (process.env.MYSQL_SSL === 'true') {
    config.ssl = {};
  }

  return config;
};

// Create MySQL connection pool
const mysqlPool = mysql.createPool(getMySQLConfig());

// Test MySQL connection
mysqlPool.getConnection()
  .then((connection) => {
    const config = getMySQLConfig();
    console.log(`✅ Connected to MySQL database: ${config.database}@${config.host}:${config.port} as ${config.user}`);
    connection.release();
  })
  .catch((err: any) => {
    const config = getMySQLConfig();
    console.error('❌ Error connecting to MySQL database:', err.message);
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
    console.error('   2. Verify host, port, database, and credentials in .env file');
    console.error('   3. Check firewall settings');
    console.error('   4. Try increasing MYSQL_CONNECT_TIMEOUT in .env (default: 30000ms)');
  });

// Helper function to execute queries
export const mysqlQuery = async (text: string, params?: any[]) => {
  const start = Date.now();
  try {
    const [rows, fields] = await mysqlPool.execute(text, params);
    const duration = Date.now() - start;
    console.log('Executed MySQL query', { text, duration, rows: Array.isArray(rows) ? rows.length : 0 });
    return { rows, fields };
  } catch (error) {
    console.error('MySQL query error', { text, error });
    throw error;
  }
};

// Helper function to get a connection from the pool (for transactions)
export const getMySQLConnection = async () => {
  return await mysqlPool.getConnection();
};

// Export the pool for advanced usage
export { mysqlPool };

// Export default pool
export default mysqlPool;

