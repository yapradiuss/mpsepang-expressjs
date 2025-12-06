const fs = require('fs');
const path = require('path');
require('dotenv').config();

console.log('🔍 Validating .env file...\n');

// Required environment variables
const requiredVars = [
  'DB_HOST',
  'DB_PORT',
  'DB_NAME',
  'DB_USER',
  'DB_PASSWORD'
];

// Optional environment variables
const optionalVars = [
  'DB_MAX_CLIENTS',
  'DB_IDLE_TIMEOUT_MS',
  'DB_CONNECTION_TIMEOUT_MS',
  'PORT',
  'NODE_ENV'
];

let hasErrors = false;
let hasWarnings = false;

// Check if .env file exists
const envPath = path.join(__dirname, '.env');
if (!fs.existsSync(envPath)) {
  console.error('❌ .env file not found!');
  console.log('💡 Create it by copying .env.example: cp .env.example .env\n');
  process.exit(1);
}

console.log('✅ .env file exists\n');

// Validate required variables
console.log('📋 Checking required variables:');
requiredVars.forEach(varName => {
  const value = process.env[varName];
  if (!value || value.trim() === '') {
    console.error(`❌ ${varName} is missing or empty`);
    hasErrors = true;
  } else if (varName === 'DB_PASSWORD' && value === 'your_password_here') {
    console.warn(`⚠️  ${varName} still has the default placeholder value`);
    hasWarnings = true;
  } else {
    // Mask sensitive values
    const displayValue = varName === 'DB_PASSWORD' 
      ? '*'.repeat(value.length) 
      : value;
    console.log(`✅ ${varName}=${displayValue}`);
  }
});

// Validate optional variables
console.log('\n📋 Checking optional variables:');
optionalVars.forEach(varName => {
  const value = process.env[varName];
  if (value) {
    console.log(`✅ ${varName}=${value}`);
  } else {
    console.log(`⚪ ${varName} (not set, using default)`);
  }
});

// Validate DB_PORT is a number
console.log('\n🔢 Validating data types:');
const port = process.env.DB_PORT;
if (port && isNaN(parseInt(port, 10))) {
  console.error(`❌ DB_PORT must be a number, got: ${port}`);
  hasErrors = true;
} else if (port) {
  console.log(`✅ DB_PORT is a valid number: ${port}`);
}

// Validate PORT is a number (if set)
const serverPort = process.env.PORT;
if (serverPort && isNaN(parseInt(serverPort, 10))) {
  console.error(`❌ PORT must be a number, got: ${serverPort}`);
  hasErrors = true;
} else if (serverPort) {
  console.log(`✅ PORT is a valid number: ${serverPort}`);
}

// Summary
console.log('\n' + '='.repeat(50));
if (hasErrors) {
  console.error('❌ Validation failed! Please fix the errors above.');
  process.exit(1);
} else if (hasWarnings) {
  console.warn('⚠️  Validation passed with warnings. Please update placeholder values.');
  process.exit(0);
} else {
  console.log('✅ All validations passed! Your .env file is correct.');
  process.exit(0);
}

