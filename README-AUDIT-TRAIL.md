# Audit Trail Setup Guide

## Quick Setup

To create the `audit_trail` table in the `mpsepangiocdb` database, run:

```bash
mysql -u root -p mpsepangiocdb < src/routes/audit-trail/create-audit-table.sql
```

Or use the helper script:

```bash
./create-audit-table.sh
```

## Manual Setup

If you prefer to run SQL manually:

1. Connect to MySQL:
   ```bash
   mysql -u root -p
   ```

2. Select the database:
   ```sql
   USE mpsepangiocdb;
   ```

3. Create the table (copy and paste the SQL from `src/routes/audit-trail/create-audit-table.sql`):
   ```sql
   CREATE TABLE IF NOT EXISTS audit_trail (
     id INT AUTO_INCREMENT PRIMARY KEY,
     timestamp DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
     user_id VARCHAR(255),
     user_name VARCHAR(255),
     user_email VARCHAR(255),
     action VARCHAR(50) NOT NULL,
     category VARCHAR(50) NOT NULL,
     resource VARCHAR(255),
     description TEXT,
     ip_address VARCHAR(45),
     user_agent TEXT,
     status VARCHAR(20) NOT NULL DEFAULT 'SUCCESS',
     metadata JSON,
     created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
     INDEX idx_timestamp (timestamp),
     INDEX idx_user_email (user_email),
     INDEX idx_action (action),
     INDEX idx_category (category),
     INDEX idx_status (status),
     INDEX idx_resource (resource)
   ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
   ```

## Verify Table Creation

After creating the table, verify it exists:

```bash
mysql -u root -p mpsepangiocdb -e "SHOW TABLES LIKE 'audit_trail';"
```

Or check the table structure:

```bash
mysql -u root -p mpsepangiocdb -e "DESCRIBE audit_trail;"
```

## Important Notes

- **Database**: `mpsepangiocdb` (dedicated database)
- **Table**: `audit_trail` (dedicated table)
- **Independence**: This system is completely isolated and has no dependencies on mpod/osd or other systems
- **Auto-logging**: Page views are automatically logged when users navigate to admin pages

## Troubleshooting

If you get "Database does not exist" error:
```bash
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS mpsepangiocdb;"
```

If you get "Access denied" error:
- Make sure you're using the correct MySQL root password
- Check MySQL user permissions

