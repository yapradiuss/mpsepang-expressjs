# Bridge API Routes

This folder contains the API routes for the `bridge` table.

## Endpoints

### GET /api/bridge
Get all bridge records with pagination.

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Number of records per page (default: 100)
- `sortBy` (optional): Column name to sort by
- `sortOrder` (optional): Sort order - 'ASC' or 'DESC' (default: 'ASC')

**Example:**
```
GET /api/bridge?page=1&limit=10&sortBy=gid&sortOrder=ASC
```

**Response:**
```json
{
  "bridge": [
    {
      "gid": 1,
      "objectid": 1.0,
      "lable_id": "SLG-SPG-BRD-0001",
      "state": "SELANGOR",
      "state_code": 10.0,
      "district": "SEPANG",
      "district_c": 10.0,
      "route_id": "SE00002",
      "route_name": "PERSIARAN RIMBA PERMAI",
      "park_name": "CYBERJAYA",
      "direction": "I",
      "lane": 1.0,
      "km_from": 1.698,
      "km_to": 1.753,
      "length_km_": 0.055,
      "latitude_s": 2.91219197212,
      "longitude_": 101.658884458,
      "latitude_e": 2.91219889516,
      "longitude1": 101.659380288,
      "altitude": 42.6,
      "events": "Bridge Start",
      "file_name_": "SE00002UL1000T002 Driver Cam  0000399.jpg",
      "file_name1": "SE00002UL1000T002 Driver Cam  0000410.jpg",
      "routeid": "SE00002-10-10-I-1",
      "offset": 18.0,
      "geom": { ... }, // GeoJSON format
      "latitude_s": 2.91219197212, // Extracted from geom start point
      "longitude_s": 101.658884458,
      "latitude_e": 2.91219889516, // Extracted from geom end point
      "longitude_e": 101.659380288
    }
  ]
}
```

### GET /api/bridge/:id
Get a single bridge record by ID.

**Parameters:**
- `id`: The ID of the bridge record (searches in gid, id, bridge_id, objectid columns)

**Example:**
```
GET /api/bridge/1
```

**Response:**
```json
{
  "bridge": [
    {
      "gid": 1,
      ...
    }
  ]
}
```

### GET /api/bridge/structure
Get the table structure/metadata.

**Example:**
```
GET /api/bridge/structure
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "column_name": "gid",
      "data_type": "integer",
      "character_maximum_length": null,
      "is_nullable": "NO",
      "column_default": "nextval('bridge_gid_seq'::regclass)"
    },
    ...
  ]
}
```

### GET /api/bridge/search
Search bridge records by field and value.

**Query Parameters:**
- `field` (required): Column name to search in
- `value` (required): Search value (case-insensitive partial match)
- `page` (optional): Page number (default: 1)
- `limit` (optional): Number of records per page (default: 100)

**Example:**
```
GET /api/bridge/search?field=route_name&value=CYBERJAYA&page=1&limit=10
```

**Response:**
```json
{
  "bridge": [
    {
      "gid": 1,
      "route_name": "PERSIARAN RIMBA PERMAI",
      "park_name": "CYBERJAYA",
      ...
    }
  ]
}
```

## Notes

- All endpoints are read-only
- The `geom` field is automatically converted to GeoJSON format
- Start and end coordinates are extracted from the MULTILINESTRING M geometry
- The API automatically detects the correct table name (handles schema variations)

