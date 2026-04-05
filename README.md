# Finance Dashboard Backend

A modern, well-structured backend API for managing financial records with role-based access control, data analytics, and dashboard summaries.

## Overview

This project demonstrates solid backend engineering principles with:

- **Clean Architecture**: Separated concerns with repositories, services, and controllers
- **Role-Based Access Control (RBAC)**: Fine-grained permissions system with three role levels
- **RESTful API Design**: Well-organized endpoints with consistent response formats
- **Data Validation**: Comprehensive input validation and error handling
- **Database Modeling**: Relational data model with proper constraints and relationships
- **TypeScript**: Type-safe implementation with full type support
- **Real Database**: PostgreSQL for production-ready data persistence

## Architecture Overview

```
src/
├── database/
│   ├── connection.ts          # Database connection configuration
│   ├── entities/              # Data models (User, Role, Permission, etc.)
│   ├── migrations/            # Database migrations
│   └── seeds/                 # Database seeding scripts
├── repositories/              # Data access layer
├── services/                  # Business logic layer
├── controllers/               # Request handlers
├── routes/                    # API route definitions
├── middleware/                # Express middleware
├── types/                     # TypeScript type definitions
└── utils/                     # Helper functions and utilities
```

## Core Features

### 1. User and Role Management

- **Roles**: Admin, Analyst, Viewer
- **Permissions**: 8 granular permissions including:
  - Record management (create, view, update, delete)
  - Analytics and summary access
  - User and role management
- **User Status**: Active, Inactive, Suspended
- **Password Security**: BCrypt hashing with salt

### 2. Financial Records Management

- Create income and expense entries
- Categorize transactions
- Filter by type, category, date range
- Soft delete functionality
- Track creation metadata

### 3. Dashboard Analytics APIs

- **Summary**: Total income, expenses, net balance
- **Category Breakdown**: Spending by category
- **Monthly Trends**: Historical income/expense patterns
- **Recent Activity**: Latest transactions
- **Date Range Filtering**: Flexible time period selection

### 4. Access Control

Implemented using middleware guards:

- `requireAuth`: Verify user is authenticated
- `requireAdmin`: Verify user is admin
- `requirePermissions`: Verify specific permissions
- `requireAnyPermission`: Verify any of several permissions

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- PostgreSQL (v12 or higher)

### Installation

1. **Clone and install dependencies**:

```bash
npm install
```

2. **Configure environment**:

Create a `.env` file by copying `.env.example`:

```bash
cp .env.example .env
```

Update the database configuration:

```env
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USER=postgres
DATABASE_PASSWORD=your_password
DATABASE_NAME=finance_dashboard
PORT=3000
NODE_ENV=development
```

3. **Create database**:

```bash
# Using PostgreSQL CLI
createdb finance_dashboard
```

4. **Run migrations and seed data**:

```bash
# Run database initialization
npm run db:seed
```

This creates:
- 3 roles (Admin, Analyst, Viewer)
- 8 permissions setup
- 10 default expense categories
- 3 demo users for testing

5. **Start the server**:

```bash
npm run dev
```

The server will start on `http://localhost:3000`

## API Endpoints

### Health Check

```
GET /health
```

Returns API status.

### Users

```
POST   /api/users                 # Create user (Admin only)
GET    /api/users                 # List users (Admin only)
GET    /api/users/:id             # Get user details
PUT    /api/users/:id             # Update user (Admin only)
DELETE /api/users/:id             # Delete user (Admin only)
PATCH  /api/users/:id/status      # Change user status (Admin only)
```

### Financial Records

```
POST   /api/records               # Create record (requires create_record permission)
GET    /api/records               # List records with filters (requires view_record)
GET    /api/records/recent        # Get recent records (requires view_record)
GET    /api/records/:id           # Get record details (requires view_record)
PUT    /api/records/:id           # Update record (requires update_record)
DELETE /api/records/:id           # Delete record (requires delete_record)
```

**Record Filters**:

```
GET /api/records?page=1&pageSize=10&type=income&categoryId=UUID&startDate=2024-01-01&endDate=2024-12-31
```

### Categories

```
POST   /api/categories            # Create category (Admin only)
GET    /api/categories            # List categories
GET    /api/categories/:id        # Get category details
PUT    /api/categories/:id        # Update category (Admin only)
DELETE /api/categories/:id        # Delete category (Admin only)
```

### Dashboard Analytics

```
GET /api/dashboard/summary         # Dashboard overview (view_summary)
GET /api/dashboard/categories      # Category breakdown (view_analytics)
GET /api/dashboard/monthly-trends  # Monthly trends (view_analytics)
```

**Date Range Parameters**:

```
?startDate=2024-01-01&endDate=2024-12-31
```

## Authentication

For development, the API uses mock authentication via header:

```
X-User-ID: <user-uuid-from-demo-data>
```

**Note**: In production, implement proper JWT token authentication.

### Demo Users

After running seed, use these test users:

- **Admin**: `admin@example.com` / `AdminPass123`
- **Analyst**: `analyst@example.com` / `AnalystPass123`
- **Viewer**: `viewer@example.com` / `ViewerPass123`

To test, include the user ID in the header:

```bash
curl -H "X-User-ID: <admin-user-id>" http://localhost:3000/api/users
```

## Request/Response Format

### Success Response

```json
{
  "success": true,
  "data": { /* response data */ },
  "message": "Operation successful"
}
```

### Error Response

```json
{
  "success": false,
  "error": "Descriptive error message"
}
```

## Data Validation

All inputs are validated with clear error messages:

- **Email**: Valid format with regex validation
- **Password**: Min 8 chars, 1 uppercase, 1 lowercase, 1 number
- **Amount**: Positive decimal numbers
- **Date**: Valid date format
- **UUID**: Valid UUID format for references
- **Color**: Hex color codes (#RRGGBB)

## Permissions System

### Permission Types

- `create_record`: Create financial records
- `view_record`: View financial records
- `update_record`: Update records
- `delete_record`: Delete records
- `view_analytics`: View analytics endpoints
- `view_summary`: View dashboard summary
- `manage_users`: Create/update/delete users
- `manage_roles`: Manage role assignments

### Role Permissions

| Permission | Viewer | Analyst | Admin |
|-----------|--------|---------|-------|
| view_record | ✓ | ✓ | ✓ |
| create_record | | ✓ | ✓ |
| update_record | | | ✓ |
| delete_record | | | ✓ |
| view_summary | ✓ | ✓ | ✓ |
| view_analytics | ✓ | ✓ | ✓ |
| manage_users | | | ✓ |
| manage_roles | | | ✓ |

## Database Schema

### Users

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY,
  email VARCHAR UNIQUE NOT NULL,
  name VARCHAR NOT NULL,
  password VARCHAR NOT NULL,
  status ENUM('active', 'inactive', 'suspended'),
  role_id UUID REFERENCES roles(id),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### Financial Records

```sql
CREATE TABLE financial_records (
  id UUID PRIMARY KEY,
  amount DECIMAL(15,2) NOT NULL,
  type ENUM('income', 'expense') NOT NULL,
  description TEXT,
  date DATE NOT NULL,
  is_deleted BOOLEAN DEFAULT false,
  category_id UUID REFERENCES categories(id),
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

See `src/database/entities/` for full schema definitions.

## Example Usage

### Create a Financial Record

```bash
curl -X POST http://localhost:3000/api/records \
  -H "X-User-ID: <analyst-user-id>" \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 50.00,
    "type": "expense",
    "categoryId": "<category-uuid>",
    "date": "2024-01-15",
    "description": "Grocery shopping"
  }'
```

### Get Dashboard Summary

```bash
curl http://localhost:3000/api/dashboard/summary \
  -H "X-User-ID: <user-id>" \
  -H "Content-Type: application/json"
```

Response:

```json
{
  "success": true,
  "data": {
    "totalIncome": 5000.00,
    "totalExpenses": 2000.00,
    "netBalance": 3000.00,
    "categoryStats": [
      {
        "categoryId": "uuid",
        "categoryName": "Groceries",
        "total": 500.00,
        "count": 12
      }
    ],
    "recentActivity": [ /* records */ ],
    "monthlyTrend": [ /* trends */ ]
  }
}
```

## Design Decisions

### 1. Soft Deletes

Financial records use soft deletes (`isDeleted` flag) to preserve audit trails. Hard delete is available via query parameter but should be restricted.

### 2. Pagination

List endpoints support pagination with `page` and `pageSize` query parameters for efficient data retrieval.

### 3. Layer Architecture

- **Controllers**: Handle HTTP concerns (request/response)
- **Services**: Implement business logic and validation
- **Repositories**: Manage data access and persistence
- **Middleware**: Cross-cutting concerns (auth, error handling)

### 4. Type Safety

Full TypeScript with strict mode ensures type safety throughout the codebase.

### 5. Error Handling

Custom error classes for different scenarios:

- `ApplicationError`: Base for all application errors
- `ValidationError`: Input validation failures (400)
- `UnauthorizedError`: Missing authentication (401)
- `ForbiddenError`: Insufficient permissions (403)
- `NotFoundError`: Resource not found (404)
- `ConflictError`: Duplicate or conflicting data (409)

## Optional Enhancements

The following features can be easily added:

- **JWT Authentication**: Replace mock auth with JWT tokens
- **Search**: Add full-text search for records
- **Export**: CSV/Excel export of financial data
- **Recurring Records**: Support for recurring transactions
- **Budgets**: Track spending against budgets
- **Multi-Currency**: Support for multiple currencies
- **Notifications**: Email/SMS alerts for spending
- **Audit Logs**: Detailed logging of all actions
- **Unit Tests**: Jest test suite for all services
- **API Documentation**: Swagger/OpenAPI specs

## Database Setup for Development

### Quick Start with Docker

```bash
docker run --name finance-db -e POSTGRES_PASSWORD=password -d -p 5432:5432 postgres:15
```

Then configure `.env` with the docker container credentials.

## Assumptions

1. **Authentication**: For development, auth is mocked via headers. Production requires JWT or OAuth2.
2. **Database**: PostgreSQL is required. SQLite could be used for simplified local development.
3. **Validation**: Email and password constraints can be customized per organization requirements.
4. **Soft Deletes**: Used for financial records to maintain audit trails.
5. **Timezone**: Assumes UTC for all date/time storage.
6. **Concurrency**: Assumes low to medium traffic; caching can be added as needed.

## Troubleshooting

### Database Connection Issues

Verify PostgreSQL is running and credentials in `.env` are correct:

```bash
psql -h localhost -U postgres -d finance_dashboard
```

### Port Already in Use

Change PORT in `.env` or kill the process using port 3000.

### Seed Data Not Created

Ensure database exists:

```bash
createdb finance_dashboard
npm run db:seed
```

## Performance Considerations

- **Indexes**: Added on frequently queried fields (date, type, category)
- **Pagination**: Implemented by default on list endpoints
- **Relationships**: Eager loading used selectively to prevent N+1 queries
- **Validation**: Input validation happens before database queries

## Security Considerations

1. **Password Hashing**: BCrypt with salting (10 rounds)
2. **SQL Injection**: TypeORM parameterized queries prevent injection
3. **Input Validation**: All inputs validated server-side
4. **CORS**: Configured for specific origins (modify as needed)
5. **Error Messages**: Production errors don't leak sensitive information

## Project Statistics

- **Lines of Code**: ~2000 (business logic + infrastructure)
- **Files**: 30+ well-organized files
- **Database Tables**: 6 entities with proper relationships
- **API Endpoints**: 20+ routes with permission checks
- **Permissions**: 8 granular permissions across 3 roles

## License

ISC

## Author

Built as a demonstration of backend engineering fundamentals.
