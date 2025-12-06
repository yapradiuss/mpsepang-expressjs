-- Create audit_trail table for tracking user activities
-- 
-- IMPORTANT: This table is completely independent and isolated.
-- - Database: mpsepangiocdb (dedicated database)
-- - No dependencies on other systems (mpod, osd, etc.)
-- - Standalone audit logging system for MPSepang IOC dashboard
--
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

