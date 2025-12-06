import dotenv from 'dotenv';
import { mysqlQuery, mysqlPool } from './src/config/mysql';

// Load environment variables
dotenv.config();

/**
 * Test MySQL database connection
 */
async function testMySQLConnection() {
  console.log('🔍 Testing MySQL database connection...');
  console.log('📋 Configuration:');
  console.log(`   Host: ${process.env.MYSQL_HOST || 'localhost'}`);
  console.log(`   Port: ${process.env.MYSQL_PORT || '3306'}`);
  console.log(`   Database: ${process.env.MYSQL_DATABASE || 'mpsepang_mysql_db'}`);
  console.log(`   User: ${process.env.MYSQL_USER || 'root'}`);
  console.log('');

  try {
    // Test 1: Simple query
    console.log('Test 1: Executing SELECT NOW()...');
    const result1 = await mysqlQuery('SELECT NOW() as `current_time`, VERSION() as mysql_version');
    const data1 = Array.isArray(result1.rows) && result1.rows.length > 0 ? result1.rows[0] : result1.rows;
    console.log('✅ Query successful!');
    console.log('   Result:', data1);
    console.log('');

    // Test 2: Show databases
    console.log('Test 2: Listing databases...');
    const result2 = await mysqlQuery('SHOW DATABASES');
    const databases = Array.isArray(result2.rows) ? result2.rows : [];
    console.log('✅ Query successful!');
    console.log(`   Found ${databases.length} databases`);
    if (databases.length > 0) {
      console.log('   Databases:', databases.map((db: any) => Object.values(db)[0]).join(', '));
    }
    console.log('');

    // Test 3: Show tables in current database
    console.log(`Test 3: Listing tables in database '${process.env.MYSQL_DATABASE || 'mpsepang_mysql_db'}'...`);
    try {
      const result3 = await mysqlQuery('SHOW TABLES');
      const tables = Array.isArray(result3.rows) ? result3.rows : [];
      console.log('✅ Query successful!');
      console.log(`   Found ${tables.length} tables`);
      if (tables.length > 0) {
        const tableNames = tables.map((table: any) => Object.values(table)[0]);
        console.log('   Tables:', tableNames.join(', '));
      } else {
        console.log('   ⚠️  No tables found in the database');
      }
    } catch (err: any) {
      console.log('   ⚠️  Could not list tables:', err.message);
    }
    console.log('');

    console.log('✅ All MySQL connection tests passed!');
    console.log('🎉 MySQL database is ready to use.');
    
    // Close the pool
    await mysqlPool.end();
    process.exit(0);
  } catch (error: any) {
    console.error('❌ MySQL connection test failed!');
    console.error('Error:', error.message);
    console.error('');
    console.error('💡 Troubleshooting tips:');
    console.error('   1. Check if MySQL server is running');
    console.error('   2. Verify database credentials in .env file');
    console.error('   3. Ensure the database exists');
    console.error('   4. Check network connectivity and firewall settings');
    console.error('   5. Verify user permissions');
    
    await mysqlPool.end();
    process.exit(1);
  }
}

// Run the test
testMySQLConnection();

