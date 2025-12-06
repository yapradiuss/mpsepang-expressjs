#!/bin/bash

# Script to create superadmin account
# Usage: ./create-superadmin.sh

echo "🔐 Creating superadmin account..."
echo ""

cd "$(dirname "$0")"

# Run the TypeScript script
ts-node src/routes/user-management/create-superadmin.ts

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Superadmin account created successfully!"
else
    echo ""
    echo "❌ Failed to create superadmin account."
    exit 1
fi

