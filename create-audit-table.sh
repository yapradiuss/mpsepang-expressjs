#!/bin/bash

# Script to create audit_trail table in mpsepangiocdb
# Usage: ./create-audit-table.sh

echo "📋 Creating audit_trail table in mpsepangiocdb database..."
echo ""

# Check if database exists
mysql -u root -p -e "USE mpsepangiocdb;" 2>/dev/null
if [ $? -ne 0 ]; then
    echo "⚠️  Database 'mpsepangiocdb' does not exist. Creating it..."
    mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS mpsepangiocdb;"
fi

# Create the table
echo "Creating audit_trail table..."
mysql -u root -p mpsepangiocdb < src/routes/audit-trail/create-audit-table.sql

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Successfully created audit_trail table!"
    echo ""
    echo "Verifying table creation..."
    mysql -u root -p mpsepangiocdb -e "SHOW TABLES LIKE 'audit_trail';"
    echo ""
    echo "✅ Done! The audit trail system is now ready to use."
else
    echo ""
    echo "❌ Failed to create table. Please check the error message above."
    exit 1
fi

