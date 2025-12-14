# Sweet Shop Management System - Backend

A RESTful API backend for managing a sweet shop, built with Node.js, TypeScript, Express, and SQLite.

## Project Structure

```
sweet-shop-management-system/
├── src/
│   ├── __tests__/          # Test files
│   ├── auth/               # Authentication module
│   ├── sweets/             # Sweets management module
│   ├── inventory/           # Inventory management module
│   ├── common/             # Shared utilities
│   │   └── utils/          # Common utility functions
│   ├── config/             # Configuration files
│   │   └── database.ts     # TypeORM database configuration
│   ├── migrations/         # Database migrations
│   └── index.ts            # Application entry point
├── dist/                   # Compiled JavaScript (generated)
├── coverage/               # Test coverage reports (generated)
├── package.json
├── tsconfig.json
├── jest.config.js
└── .eslintrc.json
```

## Prerequisites

- Node.js (v18 or higher)
- npm or yarn

## Installation

1. Install dependencies:
```bash
npm install
```

## Running the Application

### Development Mode
```bash
npm run dev
```
The server will start on `http://localhost:3000` with hot-reload enabled.

### Production Mode
```bash
npm run build
npm start
```

## Running Tests

### Run all tests:
```bash
npm test
```

### Run tests in watch mode:
```bash
npm run test:watch
```

### Run tests with coverage:
```bash
npm run test:coverage
```

## TDD Approach

This project follows Test-Driven Development (TDD) principles:

1. **Red**: Write a failing test first
2. **Green**: Implement minimal code to make the test pass
3. **Refactor**: Improve the code while keeping tests green

### Example: Health Check Endpoint

The health check endpoint (`GET /health`) was developed using TDD:

1. **Red Phase**: Created `src/__tests__/health.test.ts` with a test expecting a 200 response
2. **Green Phase**: Implemented the minimal Express route in `src/index.ts` to make the test pass
3. **Refactor Phase**: Code is kept minimal and clean

## Database

The application uses SQLite with TypeORM. The database file (`sweet-shop.db`) will be created automatically in the project root when the application starts.

## API Endpoints

### Health Check
- `GET /health` - Returns server status

*More endpoints will be added as development progresses following TDD principles.*

## Development Guidelines

- Write tests before implementing features (TDD)
- Keep code minimal and readable
- Follow SOLID principles
- Use descriptive variable and function names
- Run tests frequently to ensure everything works

## Next Steps

- Implement authentication endpoints (register, login)
- Implement sweets CRUD operations
- Implement inventory management
- Add JWT token-based authentication
- Add role-based access control (Admin vs regular users)
