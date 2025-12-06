-- Create users table for user management
-- IMPORTANT: This is completely independent from mpod/osd systems
-- Database: mpsepangiocdb (dedicated database)
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(100) NOT NULL UNIQUE,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(255),
  role VARCHAR(50) NOT NULL DEFAULT 'user',
  status VARCHAR(20) NOT NULL DEFAULT 'active',
  created_by INT,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  last_login DATETIME,
  INDEX idx_username (username),
  INDEX idx_email (email),
  INDEX idx_status (status),
  INDEX idx_role (role),
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create pages table to define available pages
CREATE TABLE IF NOT EXISTS pages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  page_path VARCHAR(255) NOT NULL UNIQUE,
  page_name VARCHAR(255) NOT NULL,
  page_group VARCHAR(100),
  description TEXT,
  icon VARCHAR(100),
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_page_path (page_path),
  INDEX idx_page_group (page_group)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create user_page_permissions table (many-to-many relationship)
CREATE TABLE IF NOT EXISTS user_page_permissions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  page_id INT NOT NULL,
  granted_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  granted_by INT,
  UNIQUE KEY unique_user_page (user_id, page_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (page_id) REFERENCES pages(id) ON DELETE CASCADE,
  FOREIGN KEY (granted_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_user_id (user_id),
  INDEX idx_page_id (page_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert default pages
INSERT INTO pages (page_path, page_name, page_group, description, icon) VALUES
('/admin', 'Dashboard', 'Admin', 'Main admin dashboard', 'LayoutDashboard'),
('/admin/users', 'Users', 'Admin', 'User management', 'Users'),
('/admin/live-cctv-feed', 'Live CCTV Feed', 'Monitoring', 'Live CCTV camera feeds', 'Camera'),
('/admin/audit-trail', 'Audit Trail', 'Admin', 'System audit logs', 'FileText'),
('/admin/news-ticker', 'News Ticker', 'Admin', 'Manage news ticker items', 'Newspaper'),
('/ioc-dashboard', 'IOC Dashboard', 'Monitoring', 'Integrated Operations Center', 'Radio'),
('/live-traffic-map', 'Live Traffic Map', 'Monitoring', 'Live traffic map', 'Map')
ON DUPLICATE KEY UPDATE page_name=VALUES(page_name);

