-- Remove Settings page from pages table
-- Run this if the settings page already exists in your database

DELETE FROM pages WHERE page_path = '/admin/settings';

-- Also remove any user permissions for the settings page
DELETE upp FROM user_page_permissions upp
INNER JOIN pages p ON upp.page_id = p.id
WHERE p.page_path = '/admin/settings';

