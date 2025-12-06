# News Ticker API

This API provides full CRUD (Create, Read, Update, Delete) operations for managing news ticker items displayed on the dashboard.

## Base URL
```
/api/news-ticker
```

## Database
- **Database**: `mpsepangiocdb` (MariaDB/MySQL)
- **Table**: `news_ticker`
- **Connection**: Uses localhost MariaDB connection

## Endpoints

### 1. Get All News Ticker Items
**GET** `/api/news-ticker`

Get all news ticker items with pagination, filtering, and sorting support.

**Query Parameters:**
- `status` (optional): Filter by status (`active` or `inactive`)
- `page` (optional): Page number (default: 1)
- `limit` (optional): Records per page (default: 100)
- `sortBy` (optional): Column name to sort by (default: `created_at`)
- `sortOrder` (optional): `ASC` or `DESC` (default: `DESC`)

**Example:**
```bash
GET /api/news-ticker?status=active&page=1&limit=50&sortBy=priority&sortOrder=DESC
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "title": "System Maintenance",
      "content": "Scheduled maintenance on December 1st",
      "status": "active",
      "priority": 5,
      "start_date": "2024-12-01 00:00:00",
      "end_date": "2024-12-02 00:00:00",
      "created_at": "2024-11-20 10:00:00",
      "updated_at": "2024-11-20 10:00:00",
      "created_by_name": "admin"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 50,
    "total": 10,
    "totalPages": 1
  }
}
```

### 2. Get Active News Ticker Items
**GET** `/api/news-ticker/active`

Get only active news ticker items that are currently within their date range. This endpoint is designed for public display.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "title": "System Maintenance",
      "content": "Scheduled maintenance on December 1st",
      "priority": 5,
      "start_date": "2024-12-01 00:00:00",
      "end_date": "2024-12-02 00:00:00",
      "created_at": "2024-11-20 10:00:00"
    }
  ]
}
```

**Notes:**
- Only returns items with `status = 'active'`
- Filters by date range (items where current date is between `start_date` and `end_date`)
- Items with `NULL` dates are included (no date restrictions)
- Sorted by priority (DESC) then created_at (DESC)

### 3. Get News Ticker Item by ID
**GET** `/api/news-ticker/:id`

Get a single news ticker item by its ID.

**Example:**
```bash
GET /api/news-ticker/1
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "System Maintenance",
    "content": "Scheduled maintenance on December 1st",
    "status": "active",
    "priority": 5,
    "start_date": "2024-12-01 00:00:00",
    "end_date": "2024-12-02 00:00:00",
    "created_at": "2024-11-20 10:00:00",
    "updated_at": "2024-11-20 10:00:00",
    "created_by_name": "admin"
  }
}
```

### 4. Create News Ticker Item
**POST** `/api/news-ticker`

Create a new news ticker item.

**Request Body:**
```json
{
  "title": "System Maintenance",
  "content": "Scheduled maintenance on December 1st from 2 AM to 4 AM",
  "status": "active",
  "priority": 5,
  "start_date": "2024-12-01T00:00:00",
  "end_date": "2024-12-02T00:00:00",
  "created_by": 1
}
```

**Fields:**
- `title` (required): News item title
- `content` (required): News item content/description
- `status` (optional): `active` or `inactive` (default: `active`)
- `priority` (optional): Priority number, higher numbers appear first (default: 0)
- `start_date` (optional): When to start showing the item (ISO datetime string)
- `end_date` (optional): When to stop showing the item (ISO datetime string)
- `created_by` (optional): ID of the user creating the item

**Response:**
```json
{
  "success": true,
  "message": "News ticker item created successfully",
  "data": {
    "id": 1
  }
}
```

### 5. Update News Ticker Item
**PUT** `/api/news-ticker/:id`

Update an existing news ticker item.

**Request Body:**
```json
{
  "title": "Updated System Maintenance",
  "content": "Updated maintenance schedule",
  "status": "inactive",
  "priority": 10,
  "start_date": "2024-12-01T00:00:00",
  "end_date": "2024-12-02T00:00:00"
}
```

**Fields:** (all optional, only include fields to update)
- `title`: News item title
- `content`: News item content/description
- `status`: `active` or `inactive`
- `priority`: Priority number
- `start_date`: Start date (ISO datetime string or null)
- `end_date`: End date (ISO datetime string or null)

**Response:**
```json
{
  "success": true,
  "message": "News ticker item updated successfully"
}
```

### 6. Delete News Ticker Item
**DELETE** `/api/news-ticker/:id`

Delete a news ticker item.

**Example:**
```bash
DELETE /api/news-ticker/1
```

**Response:**
```json
{
  "success": true,
  "message": "News ticker item deleted successfully"
}
```

## Features

- ✅ **Full CRUD Operations**: Create, Read, Update, Delete news items
- ✅ **Status Management**: Active/Inactive status control
- ✅ **Priority System**: Higher priority items appear first
- ✅ **Date Range Filtering**: Optional start and end dates for scheduled display
- ✅ **Pagination**: Built-in pagination support for large datasets
- ✅ **Sorting**: Sort by any column in ascending or descending order
- ✅ **Active Items Endpoint**: Special endpoint for public display with automatic date filtering
- ✅ **User Tracking**: Tracks which user created each item
- ✅ **Error Handling**: Comprehensive error handling with descriptive messages

## Database Schema

```sql
CREATE TABLE news_ticker (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'active',
  priority INT DEFAULT 0,
  start_date DATETIME,
  end_date DATETIME,
  created_by INT,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
);
```

## Setup

1. Create the database table:
```bash
mysql -u root -p mpsepangiocdb < src/routes/news-ticker/create-news-ticker-table.sql
```

2. The API will be available at `/api/news-ticker` once the server is running.

## Notes

- All dates should be provided in ISO 8601 format (e.g., `2024-12-01T00:00:00`)
- The `active` endpoint automatically filters items based on current date and status
- Items with `NULL` start_date or end_date are considered to have no date restrictions
- Priority is used for ordering when multiple items are displayed
- The `created_by` field links to the `users` table but is optional

