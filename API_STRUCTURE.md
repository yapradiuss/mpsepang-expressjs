# API Structure Documentation

This backend follows a modular structure where each database table has its own folder containing routes and controllers.

## Project Structure

```
src/
├── config/
│   └── database.ts          # Database configuration
├── controllers/            # Business logic for each table
│   └── blok_perancangan.controller.ts
├── routes/                  # Route definitions organized by table
│   └── blok_perancangan/
│       ├── blok_perancangan.routes.ts
│       └── README.md
└── server.ts                # Main server file
```

## Adding a New Table API

To add a new table API, follow these steps:

### 1. Create Controller
Create a file in `src/controllers/`:
```typescript
// src/controllers/your_table.controller.ts
import { Request, Response } from 'express';
import { query } from '../config/database';

export const getAllYourTable = async (req: Request, res: Response) => {
  // Implementation
};

export const getYourTableById = async (req: Request, res: Response) => {
  // Implementation
};
```

### 2. Create Routes Folder
Create a folder in `src/routes/your_table/`:
```typescript
// src/routes/your_table/your_table.routes.ts
import { Router } from 'express';
import { getAllYourTable, getYourTableById } from '../../controllers/your_table.controller';

const router = Router();
router.get('/', getAllYourTable);
router.get('/:id', getYourTableById);
export default router;
```

### 3. Register Route in Server
Add to `src/server.ts`:
```typescript
import yourTableRoutes from './routes/your_table/your_table.routes';
app.use('/api/your_table', yourTableRoutes);
```

## Read-Only Policy

All APIs are **read-only** by design:
- ✅ Only GET endpoints are implemented
- ❌ No POST, PUT, PATCH, or DELETE endpoints
- ✅ Safe for frontend consumption
- ✅ No data modification capabilities

## Standard Endpoints Pattern

Each table API should implement these standard endpoints:

1. **GET /api/{table_name}** - Get all records (with pagination)
2. **GET /api/{table_name}/:id** - Get single record by ID
3. **GET /api/{table_name}/structure** - Get table metadata
4. **GET /api/{table_name}/search** - Search records

## Query Parameters

### Pagination
- `page`: Page number (default: 1)
- `limit`: Records per page (default: 100)

### Sorting
- `sortBy`: Column name to sort by
- `sortOrder`: ASC or DESC (default: ASC)

### Search
- `field`: Column name to search in
- `value`: Search term (case-insensitive)

## Response Format

### Success Response
```json
{
  "success": true,
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 100,
    "total": 500,
    "totalPages": 5
  }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error message",
  "error": "Detailed error information"
}
```

## Current Tables

- ✅ `blok_perancangan` - `/api/blok_perancangan`

## Best Practices

1. **Always use parameterized queries** to prevent SQL injection
2. **Handle errors gracefully** with try-catch blocks
3. **Return consistent response format** across all endpoints
4. **Log errors** for debugging
5. **Document endpoints** in each table's README.md
6. **Keep controllers focused** on business logic
7. **Keep routes simple** - just route definitions

