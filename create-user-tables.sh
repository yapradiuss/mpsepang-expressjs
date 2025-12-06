#!/bin/bash

# Script to create user management tables in mpsepangiocdb
# Usage: ./create-user-tables.sh

echo "📋 Creating user management tables in mpsepangiocdb database..."
echo ""

# Check if database exists
mysql -u root -p -e "USE mpsepangiocdb;" 2>/dev/null
if [ $? -ne 0 ]; then
    echo "⚠️  Database 'mpsepangiocdb' does not exist. Creating it..."
    mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS mpsepangiocdb;"
fi

# Create the tables
echo "Creating user management tables..."
mysql -u root -p mpsepangiocdb < src/routes/user-management/create-user-tables.sql

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Successfully created user management tables!"
    echo ""
    echo "Verifying table creation..."
    mysql -u root -p mpsepangiocdb -e "SHOW TABLES;"
    echo ""
    echo "✅ Done! The user management system is now ready to use."
else
    echo ""
    echo "❌ Failed to create tables. Please check the error message above."
    exit 1
fi

