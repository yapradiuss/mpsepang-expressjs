# Maklumat Akaun API

This API provides read-only access to the `maklumat_akaun` table in PostgreSQL database.

## Base URL
```
/api/maklumat_akaun
```

## Endpoints

### 1. Get All Records
**GET** `/api/maklumat_akaun`

Get all records with pagination support.

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Records per page (default: 100)
- `sortBy` (optional): Column name to sort by
- `sortOrder` (optional): `ASC` or `DESC` (default: `ASC`)

**Example:**
```bash
GET /api/maklumat_akaun?page=1&limit=50&sortBy=created_at&sortOrder=DESC
```

**Response:**
```json
{
  "success": true,
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 50,
    "total": 1000,
    "totalPages": 20
  }
}
```

### 2. Get Record by ID
**GET** `/api/maklumat_akaun/:id`

Get a single record by its ID.

**Example:**
```bash
GET /api/maklumat_akaun/123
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

### 3. Get Table Structure
**GET** `/api/maklumat_akaun/structure`

Get table metadata including column names, data types, and constraints.

**Example:**
```bash
GET /api/maklumat_akaun/structure
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "column_name": "id",
      "data_type": "integer",
      "character_maximum_length": null,
      "is_nullable": "NO",
      "column_default": "nextval('maklumat_akaun_id_seq'::regclass)"
    },
    ...
  ]
}
```

### 4. Search Records
**GET** `/api/maklumat_akaun/search`

Search records by field and value (case-insensitive).

**Query Parameters:**
- `field` (required): Column name to search in
- `value` (required): Search term
- `page` (optional): Page number (default: 1)
- `limit` (optional): Records per page (default: 100)

**Example:**
```bash
GET /api/maklumat_akaun/search?field=nama&value=john&page=1&limit=20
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

## Features

- ✅ **Read-only**: All endpoints are GET requests (no data modification)
- ✅ **Pagination**: Built-in pagination support for large datasets
- ✅ **Sorting**: Sort by any column in ascending or descending order
- ✅ **Search**: Case-insensitive search across any field
- ✅ **Geometry Support**: Automatically detects and converts geometry columns to GeoJSON format with latitude/longitude
- ✅ **Table Discovery**: Automatically finds the correct table name (handles schema prefixes and case variations)
- ✅ **Error Handling**: Comprehensive error handling with descriptive messages

## Database

- **Database Type**: PostgreSQL
- **Table Name**: `maklumat_akaun` (or `layers.maklumat_akaun` if in layers schema)
- **Connection**: Uses PostgreSQL connection pool from `config/database.ts`

## Error Responses

All endpoints return errors in the following format:

```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error information"
}
```

**Common HTTP Status Codes:**
- `200`: Success
- `400`: Bad Request (missing required parameters)
- `404`: Not Found (record not found)
- `500`: Internal Server Error

## Notes

- The API automatically handles geometry columns if present in the table
- Geometry data is converted to GeoJSON format and includes latitude/longitude coordinates
- The API tries multiple common ID column names (`id`, `maklumat_akaun_id`, `akaun_id`, `gid`, `no_akaun`, `akaun_no`)
- Table name discovery handles various naming conventions (schema prefixes, case variations)

