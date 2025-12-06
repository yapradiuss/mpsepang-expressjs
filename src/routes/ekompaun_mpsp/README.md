# E-Kompaun MPSP API

This API provides read-only access to the `ekompaun_mpsp` table in PostgreSQL database.

## Base URL
```
/api/ekompaun_mpsp
```

## Endpoints

### 1. Get All Records
**GET** `/api/ekompaun_mpsp`

Get all records with pagination support.

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Records per page (default: 100)
- `sortBy` (optional): Column name to sort by
- `sortOrder` (optional): `ASC` or `DESC` (default: `ASC`)

**Example:**
```bash
GET /api/ekompaun_mpsp?page=1&limit=50&sortBy=created_at&sortOrder=DESC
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
**GET** `/api/ekompaun_mpsp/:id`

Get a single record by its ID.

**Example:**
```bash
GET /api/ekompaun_mpsp/123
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
**GET** `/api/ekompaun_mpsp/structure`

Get table metadata including column names, data types, and constraints.

**Example:**
```bash
GET /api/ekompaun_mpsp/structure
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
      "column_default": "nextval('ekompaun_mpsp_id_seq'::regclass)"
    },
    ...
  ]
}
```

### 4. Search Records
**GET** `/api/ekompaun_mpsp/search`

Search records by field and value (case-insensitive).

**Query Parameters:**
- `field` (required): Column name to search in
- `value` (required): Search term
- `page` (optional): Page number (default: 1)
- `limit` (optional): Records per page (default: 100)

**Example:**
```bash
GET /api/ekompaun_mpsp/search?field=nama&value=john&page=1&limit=20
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

### 5. Filter by Year
**GET** `/api/ekompaun_mpsp/year/:year`

Get records filtered by year. The API automatically detects date/year columns in the table.

**Path Parameters:**
- `year` (required): Year to filter by (must be between 1900 and 2100)

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Records per page (default: 100)
- `sortBy` (optional): Column name to sort by
- `sortOrder` (optional): `ASC` or `DESC` (default: `ASC`)

**Example:**
```bash
GET /api/ekompaun_mpsp/year/2024?page=1&limit=50&sortBy=created_at&sortOrder=DESC
```

**Response:**
```json
{
  "success": true,
  "data": [...],
  "filter": {
    "year": 2024,
    "dateColumn": "tarikh"
  },
  "pagination": {
    "page": 1,
    "limit": 50,
    "total": 250,
    "totalPages": 5
  }
}
```

**Notes:**
- The API automatically searches for date/year columns with names containing: `tahun`, `year`, `tarikh`, `date`, `created`, or `updated`
- Supports integer year columns, date/timestamp columns, and string date columns
- For date columns, extracts the year using `EXTRACT(YEAR FROM ...)`
- For string columns, attempts pattern matching and date conversion

### 6. Get Jenis Kompaun Types
**GET** `/api/ekompaun_mpsp/jenis-kompaun`

Get distinct jenis kompaun types with their counts. Useful for getting all available kompaun types in the database.

**Example:**
```bash
GET /api/ekompaun_mpsp/jenis-kompaun
```

**Response:**
```json
{
  "success": true,
  "column_name": "jenis_kompaun",
  "total_records": 1500,
  "total_types": 5,
  "data": [
    {
      "jenis_kompaun": "Littering",
      "count": 450
    },
    {
      "jenis_kompaun": "Parking",
      "count": 320
    },
    {
      "jenis_kompaun": "Vandalism",
      "count": 280
    },
    {
      "jenis_kompaun": "Noise",
      "count": 250
    },
    {
      "jenis_kompaun": "Other",
      "count": 200
    }
  ]
}
```

**Notes:**
- The API automatically searches for columns with names containing: `jenis%kompaun`, `jenis_kompaun`, `jeniskompaun`, `type%kompaun`, or `kompaun_type`
- Returns distinct values sorted alphabetically
- Includes count for each type
- Only includes non-null values
- Returns metadata about the column used and total records

### 7. Get Jenis Kompaun Types by Year
**GET** `/api/ekompaun_mpsp/jenis-kompaun/year/:year`

Get distinct jenis kompaun types filtered by a specific year with their counts. Useful for analyzing kompaun types distribution per year.

**Path Parameters:**
- `year` (required): Year to filter by (must be between 1900 and 2100)

**Example:**
```bash
GET /api/ekompaun_mpsp/jenis-kompaun/year/2024
```

**Response:**
```json
{
  "success": true,
  "filter": {
    "year": 2024,
    "dateColumn": "tarikh"
  },
  "column_name": "jenis_kompaun",
  "total_records": 320,
  "total_types": 4,
  "data": [
    {
      "jenis_kompaun": "Littering",
      "count": 120
    },
    {
      "jenis_kompaun": "Parking",
      "count": 95
    },
    {
      "jenis_kompaun": "Vandalism",
      "count": 70
    },
    {
      "jenis_kompaun": "Noise",
      "count": 35
    }
  ]
}
```

**Notes:**
- Combines jenis kompaun detection with year filtering
- Automatically detects both jenis kompaun column and date/year column
- Returns distinct jenis kompaun types only for the specified year
- Includes count for each type within that year
- Returns metadata about both the jenis kompaun column and date column used
- Year validation ensures year is between 1900 and 2100

## Features

- ✅ **Read-only**: All endpoints are GET requests (no data modification)
- ✅ **Pagination**: Built-in pagination support for large datasets
- ✅ **Sorting**: Sort by any column in ascending or descending order
- ✅ **Search**: Case-insensitive search across any field
- ✅ **Year Filter**: Filter records by year with automatic date column detection
- ✅ **Jenis Kompaun Types**: Get distinct jenis kompaun types with counts
- ✅ **Jenis Kompaun by Year**: Get distinct jenis kompaun types filtered by year with counts
- ✅ **Geometry Support**: Automatically detects and converts geometry columns to GeoJSON format with latitude/longitude
- ✅ **Table Discovery**: Automatically finds the correct table name (handles schema prefixes and case variations)
- ✅ **Column Discovery**: Automatically finds relevant columns (date, jenis kompaun, etc.)
- ✅ **Error Handling**: Comprehensive error handling with descriptive messages

## Database

- **Database Type**: PostgreSQL
- **Table Name**: `ekompaun_mpsp` (or `layers.ekompaun_mpsp` if in layers schema)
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
- The API tries multiple common ID column names (`id`, `ekompaun_mpsp_id`, `ekompaun_id`, `gid`, `no_kompaun`, `kompaun_id`)
- Table name discovery handles various naming conventions (schema prefixes, case variations)

