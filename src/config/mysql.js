"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.mysqlPool = exports.getMySQLConnection = exports.mysqlQuery = void 0;
const promise_1 = __importDefault(require("mysql2/promise"));
const dotenv_1 = __importDefault(require("dotenv"));
// Load environment variables
dotenv_1.default.config();
// Get MySQL database configuration from environment variables
const getMySQLConfig = () => {
    const config = {
        host: process.env.MYSQL_HOST || 'localhost',
        port: parseInt(process.env.MYSQL_PORT || '3306', 10),
        database: process.env.MYSQL_DATABASE || 'mpsepang_mysql_db',
        user: process.env.MYSQL_USER || 'root',
        password: process.env.MYSQL_PASSWORD || '',
    };
    // Optional pool settings
    if (process.env.MYSQL_CONNECTION_LIMIT) {
        config.connectionLimit = parseInt(process.env.MYSQL_CONNECTION_LIMIT, 10);
    }
    if (process.env.MYSQL_QUEUE_LIMIT) {
        config.queueLimit = parseInt(process.env.MYSQL_QUEUE_LIMIT, 10);
    }
    if (process.env.MYSQL_CONNECT_TIMEOUT) {
        config.connectTimeout = parseInt(process.env.MYSQL_CONNECT_TIMEOUT, 10);
    }
    if (process.env.MYSQL_SSL === 'true') {
        config.ssl = {};
    }
    return config;
};
// Create MySQL connection pool
const mysqlPool = promise_1.default.createPool(getMySQLConfig());
exports.mysqlPool = mysqlPool;
// Test MySQL connection
mysqlPool.getConnection()
    .then((connection) => {
    console.log('✅ Connected to MySQL database');
    connection.release();
})
    .catch((err) => {
    console.error('❌ Error connecting to MySQL database:', err.message);
});
// Helper function to execute queries
const mysqlQuery = async (text, params) => {
    const start = Date.now();
    try {
        const [rows, fields] = await mysqlPool.execute(text, params);
        const duration = Date.now() - start;
        console.log('Executed MySQL query', { text, duration, rows: Array.isArray(rows) ? rows.length : 0 });
        return { rows, fields };
    }
    catch (error) {
        console.error('MySQL query error', { text, error });
        throw error;
    }
};
exports.mysqlQuery = mysqlQuery;
// Helper function to get a connection from the pool (for transactions)
const getMySQLConnection = async () => {
    return await mysqlPool.getConnection();
};
exports.getMySQLConnection = getMySQLConnection;
// Export default pool
exports.default = mysqlPool;
