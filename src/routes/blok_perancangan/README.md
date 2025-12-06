# Blok Perancangan API Routes

Read-only API endpoints for the `blok_perancangan` table.

## Endpoints

### Get All Records
```
GET /api/blok_perancangan
```

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Records per page (default: 100)
- `sortBy` (optional): Column name to sort by
- `sortOrder` (optional): ASC or DESC (default: ASC)

**Example:**
```
GET /api/blok_perancangan?page=1&limit=50&sortBy=id&sortOrder=DESC
```

**Response:**
```json
{
  "success": true,
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 50,
    "total": 100,
    "totalPages": 2
  }
}
```

### Get Record by ID
```
GET /api/blok_perancangan/:id
```

**Example:**
```
GET /api/blok_perancangan/123
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 123,
    ...
  }
}
```

### Get Table Structure
```
GET /api/blok_perancangan/structure
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "column_name": "id",
      "data_type": "integer",
      "is_nullable": "NO",
      ...
    },
    ...
  ]
}
```

### Search Records
```
GET /api/blok_perancangan/search?field=column_name&value=search_term
```

**Query Parameters:**
- `field` (required): Column name to search in
- `value` (required): Search term
- `page` (optional): Page number (default: 1)
- `limit` (optional): Records per page (default: 100)

**Example:**
```
GET /api/blok_perancangan/search?field=nama&value=blok&page=1&limit=20
```

**Response:**
```json
{
  "success": true,
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 5,
    "totalPages": 1
  }
}
```

## Notes

- All endpoints are **read-only** (GET requests only)
- All endpoints return JSON responses
- Error responses include a `success: false` flag and error message
- Pagination is available for list endpoints

