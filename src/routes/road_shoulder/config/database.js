"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.pool = exports.getClient = exports.query = void 0;
const pg_1 = require("pg");
const dotenv_1 = __importDefault(require("dotenv"));
// Load environment variables
dotenv_1.default.config();
// Get database configuration from environment variables
const getDatabaseConfig = () => {
    const config = {
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT || '5432', 10),
        database: process.env.DB_NAME || 'mpsepang_db',
        user: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD || '',
    };
    // Optional pool settings
    if (process.env.DB_MAX_CLIENTS) {
        config.max = parseInt(process.env.DB_MAX_CLIENTS, 10);
    }
    if (process.env.DB_IDLE_TIMEOUT_MS) {
        config.idleTimeoutMillis = parseInt(process.env.DB_IDLE_TIMEOUT_MS, 10);
    }
    if (process.env.DB_CONNECTION_TIMEOUT_MS) {
        config.connectionTimeoutMillis = parseInt(process.env.DB_CONNECTION_TIMEOUT_MS, 10);
    }
    return config;
};
// Create PostgreSQL connection pool
const pool = new pg_1.Pool(getDatabaseConfig());
exports.pool = pool;
// Test database connection
pool.on('connect', () => {
    console.log('✅ Connected to PostgreSQL database');
});
pool.on('error', (err) => {
    console.error('❌ Unexpected error on idle PostgreSQL client', err);
    process.exit(-1);
});
// Helper function to execute queries
const query = async (text, params) => {
    const start = Date.now();
    try {
        const res = await pool.query(text, params);
        const duration = Date.now() - start;
        console.log('Executed query', { text, duration, rows: res.rowCount });
        return res;
    }
    catch (error) {
        console.error('Query error', { text, error });
        throw error;
    }
};
exports.query = query;
// Helper function to get a client from the pool (for transactions)
const getClient = async () => {
    const client = await pool.connect();
    const query = client.query.bind(client);
    const release = client.release.bind(client);
    // Set a timeout on the client
    const timeout = setTimeout(() => {
        console.error('A client has been checked out for more than 5 seconds!');
    }, 5000);
    // Monkey patch the query method to log queries
    client.query = (...args) => {
        clearTimeout(timeout);
        return query(...args);
    };
    client.release = () => {
        clearTimeout(timeout);
        return release();
    };
    return client;
};
exports.getClient = getClient;
// Export default pool
exports.default = pool;
