# Finance Dashboard Backend - Copilot Instructions

This is a Node.js/TypeScript backend for a finance dashboard with role-based access control, financial records management, and analytics APIs.

## Project Structure

- **src/database/**: Database configuration and entity definitions
- **src/repositories/**: Data access layer with TypeORM
- **src/services/**: Business logic and validation
- **src/controllers/**: Request handlers for HTTP endpoints
- **src/routes/**: API route definitions
- **src/middleware/**: Authentication, authorization, and error handling
- **src/types/**: TypeScript type definitions
- **src/utils/**: Helper functions and utilities

## Quick Start

1. Install dependencies: `npm install`
2. Configure `.env` with database credentials
3. Create database: `createdb finance_dashboard`
4. Seed initial data: `npm run db:seed`
5. Start development: `npm run dev`

## Key Technologies

- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: PostgreSQL + TypeORM
- **Authentication**: Mock headers (can be extended with JWT)
- **Validation**: Custom validation utilities
- **Error Handling**: Custom error classes and middleware

## Testing the API

After starting the server, test endpoints with:

```bash
# Health check
curl http://localhost:3000/health

# API documentation
curl http://localhost:3000/api

# With authentication (replace with actual user ID)
curl -H "X-User-ID: <user-id>" http://localhost:3000/api/users
```

## Main Features

1. **User & Role Management**: RBAC with Viewer, Analyst, Admin roles
2. **Financial Records**: Create, read, update, delete transactions
3. **Categories**: Organize records by spending/income categories
4. **Dashboard Analytics**: Summary statistics, trends, breakdowns
5. **Access Control**: Permission-based endpoint protection
6. **Validation**: Comprehensive input validation
7. **Error Handling**: Standardized error responses

## API Overview

- `POST /api/users` - Create user (Admin only)
- `GET /api/users` - List users (Admin only)
- `POST /api/records` - Create record
- `GET /api/records` - List records with filters
- `GET /api/dashboard/summary` - Dashboard summary
- `GET /api/dashboard/categories` - Category breakdown
- `GET /api/dashboard/monthly-trends` - Monthly trends

See README.md for full API documentation.

## Development Guidelines

- Follow the repository → service → controller pattern
- Add validation in services before database operations
- Use custom error classes for different error scenarios
- Keep middleware focused on cross-cutting concerns
- Write database queries through repositories only

## Notes for Copilot

- This is a production-ready architecture but can be extended
- Database: PostgreSQL (can use SQLite for simplified local setup)
- Authentication: Currently mock-based via headers (extend with JWT if needed)
- No external APIs are required
- The project is structured for clarity and maintainability
