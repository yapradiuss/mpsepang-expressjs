import dotenv from 'dotenv';
import { mysqlQuery } from './src/config/mysql';

// Load environment variables
dotenv.config();

/**
 * Test the camonoff API query directly
 */
async function testCamonoffAPI() {
  console.log('🔍 Testing camonoff API query...');
  console.log('📋 Testing device ID: c8155800002f');
  console.log('');

  try {
    // Test the exact query used in the API
    const deviceId = 'c8155800002f';
    const queryText = 'SELECT hid, status FROM camonoff WHERE hid = ?';
    
    console.log('Query:', queryText);
    console.log('Parameters:', [deviceId]);
    console.log('');

    const result = await mysqlQuery(queryText, [deviceId]);
    const rows = Array.isArray(result.rows) ? result.rows : [];

    if (rows.length === 0) {
      console.log('⚠️  No device found with ID:', deviceId);
      console.log('');
      console.log('💡 Checking available devices...');
      
      // Get a sample of available device IDs
      const sampleResult = await mysqlQuery('SELECT DISTINCT hid FROM camonoff LIMIT 10');
      const sampleRows = Array.isArray(sampleResult.rows) ? sampleResult.rows : [];
      
      if (sampleRows.length > 0) {
        console.log('Available device IDs (sample):');
        sampleRows.forEach((row: any) => {
          console.log(`   - ${row.hid}`);
        });
      }
    } else {
      console.log('✅ Query successful!');
      console.log('📊 Result:');
      console.log(JSON.stringify(rows[0], null, 2));
    }

    console.log('');
    console.log('✅ Test completed!');
    
    process.exit(0);
  } catch (error: any) {
    console.error('❌ Test failed!');
    console.error('Error:', error.message);
    console.error('');
    console.error('💡 Troubleshooting tips:');
    console.error('   1. Check if the camonoff table exists');
    console.error('   2. Verify the device ID exists in the table');
    console.error('   3. Check MySQL connection settings');
    
    process.exit(1);
  }
}

// Run the test
testCamonoffAPI();

