"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
const mysql_1 = require("./src/config/mysql");
// Load environment variables
dotenv_1.default.config();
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
        const result = await (0, mysql_1.mysqlQuery)(queryText, [deviceId]);
        const rows = Array.isArray(result.rows) ? result.rows : [];
        if (rows.length === 0) {
            console.log('⚠️  No device found with ID:', deviceId);
            console.log('');
            console.log('💡 Checking available devices...');
            // Get a sample of available device IDs
            const sampleResult = await (0, mysql_1.mysqlQuery)('SELECT DISTINCT hid FROM camonoff LIMIT 10');
            const sampleRows = Array.isArray(sampleResult.rows) ? sampleResult.rows : [];
            if (sampleRows.length > 0) {
                console.log('Available device IDs (sample):');
                sampleRows.forEach((row) => {
                    console.log(`   - ${row.hid}`);
                });
            }
        }
        else {
            console.log('✅ Query successful!');
            console.log('📊 Result:');
            console.log(JSON.stringify(rows[0], null, 2));
        }
        console.log('');
        console.log('✅ Test completed!');
        process.exit(0);
    }
    catch (error) {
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
