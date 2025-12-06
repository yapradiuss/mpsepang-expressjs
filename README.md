# MPSepang IOC Backend API

Express.js backend server with PostgreSQL database integration.

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy the example environment file and update with your database credentials:

```bash
cp .env.example .env
```

Edit `.env` with your PostgreSQL credentials:

```env
# PostgreSQL Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=mpsepang_db
DB_USER=postgres
DB_PASSWORD=your_password_here

# Database Connection Pool Settings (optional)
DB_MAX_CLIENTS=20
DB_IDLE_TIMEOUT_MS=30000
DB_CONNECTION_TIMEOUT_MS=2000

# Server Configuration
PORT=3001
NODE_ENV=development
```

### 3. Start the Server

**Using TypeScript:**
```bash
npm run ts:dev
```

**Using JavaScript:**
```bash
npm run dev
```

**Production:**
```bash
npm start
```

## Database Configuration

The database configuration is located in `src/config/database.ts` (TypeScript) or `src/config/database.js` (JavaScript).

### Usage Example

**TypeScript:**
```typescript
import { query, getClient } from './config/database';

// Simple query
const result = await query('SELECT * FROM users WHERE id = $1', [1]);

// Transaction example
const client = await getClient();
try {
  await client.query('BEGIN');
  await client.query('INSERT INTO users (name) VALUES ($1)', ['John']);
  await client.query('COMMIT');
} catch (error) {
  await client.query('ROLLBACK');
  throw error;
} finally {
  client.release();
}
```

**JavaScript:**
```javascript
const { query, getClient } = require('./src/config/database');

// Simple query
const result = await query('SELECT * FROM users WHERE id = $1', [1]);
```

## API Endpoints

### Health Check
```
GET /health
```

### Database Test
```
GET /api/db/test
```

## Project Structure

```
mpsepang-shadcn-backend/
├── src/
│   ├── config/
│   │   ├── database.ts      # TypeScript database config
│   │   └── database.js      # JavaScript database config
│   └── server.ts            # TypeScript server entry
├── server.js                # JavaScript server entry
├── .env                     # Environment variables (not in git)
├── .env.example             # Environment variables template
├── tsconfig.json            # TypeScript configuration
└── package.json
```

## Features

- ✅ PostgreSQL connection pooling
- ✅ Environment variable configuration
- ✅ TypeScript support
- ✅ Query logging
- ✅ Transaction support
- ✅ Error handling
- ✅ CORS enabled
- ✅ Health check endpoint

## License

ISC

