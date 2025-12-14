# Sweet Shop Management System

A full-stack web application for managing a sweet shop, built with Test-Driven Development (TDD) practices. The system provides user authentication, sweets inventory management, purchase functionality, and admin controls.

## Project Overview

The Sweet Shop Management System is a complete solution for managing a sweet shop's inventory and operations. It consists of:

- **Backend API**: RESTful API built with Node.js, TypeScript, and Express
- **Frontend Application**: React TypeScript SPA for user interaction
- **Database**: SQLite for data persistence
- **Authentication**: JWT-based authentication with role-based access control

The system supports two user roles:
- **USER**: Can view sweets, search, and make purchases
- **ADMIN**: Full access including adding, updating, deleting sweets, and restocking inventory

## Tech Stack

### Backend
- **Runtime**: Node.js
- **Language**: TypeScript
- **Framework**: Express.js
- **Database**: SQLite with TypeORM
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcrypt
- **Testing**: Jest + Supertest
- **Code Quality**: ESLint

### Frontend
- **Framework**: React 19
- **Language**: TypeScript
- **Routing**: React Router DOM
- **HTTP Client**: Axios
- **Build Tool**: Vite
- **Styling**: CSS

## Features

### Authentication
- User registration with email and password validation
- User login with JWT token generation
- Token-based authentication for protected routes
- Automatic token refresh and session management

### Sweets Management
- **List all sweets**: View all available sweets with details
- **Search functionality**: Search by name, category, or price range
- **Create sweet**: Admin can add new sweets (name, category, price, quantity)
- **Update sweet**: Admin can modify sweet details
- **Delete sweet**: Admin can remove sweets from inventory

### Inventory Operations
- **Purchase**: Users can purchase sweets (decreases quantity by 1)
- **Restock**: Admins can restock sweets by adding quantity
- **Stock validation**: Prevents purchase when quantity is 0
- **Real-time updates**: Inventory changes reflect immediately

### Role-Based Access Control
- **USER role**: View, search, and purchase sweets
- **ADMIN role**: All USER permissions + CRUD operations + restock
- **Protected routes**: Middleware enforces authentication and authorization
- **UI adaptation**: Frontend shows/hides features based on user role

## Project Structure

```
sweet-shop-management-system/
├── src/                          # Backend source code
│   ├── __tests__/               # Test files
│   │   ├── auth/               # Authentication tests
│   │   ├── sweets/              # Sweets CRUD tests
│   │   ├── inventory/           # Inventory operation tests
│   │   └── middleware/          # Middleware tests
│   ├── auth/                    # Authentication module
│   │   ├── user.entity.ts      # User entity
│   │   ├── auth.service.ts     # Business logic
│   │   └── auth.controller.ts # HTTP handlers
│   ├── sweets/                  # Sweets module
│   │   ├── sweet.entity.ts     # Sweet entity
│   │   ├── sweets.service.ts   # Business logic
│   │   └── sweets.controller.ts# HTTP handlers
│   ├── inventory/               # Inventory module
│   │   ├── inventory.service.ts# Business logic
│   │   └── inventory.controller.ts # HTTP handlers
│   ├── common/                  # Shared utilities
│   │   ├── middleware/         # Auth & authorization middleware
│   │   ├── utils/              # JWT utilities
│   │   ├── validators/         # Validation utilities
│   │   └── types/              # TypeScript type definitions
│   ├── config/                  # Configuration
│   │   └── database.ts         # TypeORM configuration
│   ├── app.ts                   # Express app setup
│   └── server.ts                # Server bootstrap
├── frontend/                     # Frontend React application
│   ├── src/
│   │   ├── components/         # React components
│   │   ├── pages/              # Page components
│   │   ├── services/           # API service layer
│   │   ├── context/            # React context (Auth)
│   │   └── config/             # Configuration
│   └── package.json
├── package.json                 # Backend dependencies
├── tsconfig.json               # TypeScript config
├── jest.config.js              # Jest test config
└── README.md                   # This file
```

## Setup & Run Instructions

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Backend Setup

1. **Install dependencies:**
```bash
npm install
```

2. **Environment variables** (optional, defaults provided):
Create a `.env` file in the root directory:
```env
PORT=3000
JWT_SECRET=your_secret_key_here
```

3. **Run in development mode:**
```bash
npm run dev
```
Server starts on `http://localhost:3000`

4. **Run in production mode:**
```bash
npm run build
npm start
```

### Frontend Setup

1. **Navigate to frontend directory:**
```bash
cd frontend
```

2. **Install dependencies:**
```bash
npm install
```

3. **Environment variables** (optional):
Create a `.env` file in the `frontend/` directory:
```env
VITE_API_URL=http://localhost:3000
```

4. **Run development server:**
```bash
npm run dev
```
Frontend starts on `http://localhost:5173`

5. **Build for production:**
```bash
npm run build
```

## Running Tests

### Backend Tests

**Run all tests:**
```bash
npm test
```

**Run tests in watch mode:**
```bash
npm run test:watch
```

**Run tests with coverage:**
```bash
npm run test:coverage
```

**Test results:**
- 67 tests passing
- Test coverage available in `coverage/` directory
- All tests run serially to ensure database isolation

### Test Coverage

The backend follows strict TDD principles:
- **Red Phase**: Write failing tests first
- **Green Phase**: Implement minimal code to pass tests
- **Refactor Phase**: Improve code while keeping tests green

Test suites cover:
- Authentication (login, register)
- JWT token generation and verification
- Sweets CRUD operations
- Inventory operations (purchase, restock)
- Middleware (authentication, authorization)
- Validation and error handling

## API Endpoints

### Public Routes
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /health` - Health check

### Protected Routes (Require JWT)
- `GET /api/sweets` - List all sweets
- `GET /api/sweets/search` - Search sweets (query params: name, category, minPrice, maxPrice)
- `POST /api/sweets` - Create sweet (USER/ADMIN)
- `PUT /api/sweets/:id` - Update sweet (USER/ADMIN)
- `POST /api/sweets/:id/purchase` - Purchase sweet (USER/ADMIN)
- `DELETE /api/sweets/:id` - Delete sweet (ADMIN only)
- `POST /api/sweets/:id/restock` - Restock sweet (ADMIN only)

## Screenshots

### Login Page
![Login Page](screenshots/login.png)
*User login interface with email and password fields*

### Dashboard
![Dashboard](screenshots/dashboard.png)
*Main dashboard showing list of sweets with search functionality*

### Admin Features
![Admin Panel](screenshots/admin.png)
*Admin interface showing add, edit, delete, and restock options*

*Note: Screenshots will be added to the `screenshots/` directory*

## My AI Usage

### Tools Used
- **Cursor AI**: Primary AI coding assistant used throughout development

### How AI Was Used

**1. Project Initialization & Boilerplate**
- Used Cursor to generate initial project structure
- Created TypeScript configuration files
- Set up Express app boilerplate
- Generated Jest test configuration

**2. Test-Driven Development**
- AI assisted in writing test cases following TDD patterns
- Generated test structures for authentication, CRUD operations, and middleware
- Helped identify edge cases and validation scenarios
- Assisted in test refactoring and organization

**3. Code Implementation**
- Used AI to generate service layer implementations
- Created controller handlers following RESTful patterns
- Implemented middleware for authentication and authorization
- Generated TypeORM entity definitions

**4. Refactoring & Code Quality**
- AI provided suggestions for code organization
- Helped extract validation logic into reusable utilities
- Suggested improvements for separation of concerns
- Assisted in TypeScript type definitions

**5. Frontend Development**
- Generated React component structures
- Created API service layer with Axios
- Implemented authentication context
- Built modal components and forms

**6. Problem Solving**
- AI helped debug test failures and database isolation issues
- Assisted in fixing TypeScript compilation errors
- Provided solutions for JWT token handling
- Helped resolve routing and middleware issues

### What Decisions Were Made Manually

**1. Architecture & Design**
- Chose to separate app.ts and server.ts (XP best practice)
- Decided on service layer pattern for business logic
- Selected SQLite for simplicity (file-based, not in-memory)
- Chose React Context over Redux for state management

**2. Testing Strategy**
- Decided to run tests serially for database isolation
- Chose to use separate test database file
- Implemented global test setup for consistency
- Selected test organization by feature/module

**3. Security & Authentication**
- Designed JWT payload structure (userId, role)
- Chose token storage in localStorage (acceptable for this project)
- Implemented Axios interceptors for token management
- Decided on error handling approach for 401/403

**4. Business Logic**
- Defined validation rules (password min length, price > 0, etc.)
- Chose default quantity of 0 for new sweets
- Decided on purchase decrement (always by 1)
- Selected restock default amount (1 if not specified)

**5. Code Organization**
- Organized code by feature (auth, sweets, inventory)
- Separated concerns (controller → service → repository)
- Created reusable validators and utilities
- Structured frontend by component type

**6. User Experience**
- Designed modal-based forms for admin actions
- Chose to show success/error messages with auto-dismiss
- Decided on search form layout and behavior
- Selected card-based layout for sweets display

### Reflection on AI Impact

**Positive Impacts:**
- Significantly accelerated development by generating boilerplate
- Helped maintain consistency across similar code patterns
- Provided quick solutions to common problems
- Assisted in writing comprehensive test cases

**Challenges:**
- Required careful review to ensure AI-generated code met requirements
- Needed manual adjustments for project-specific patterns
- Had to refactor some AI suggestions to match TDD principles
- Required validation of AI-generated tests for completeness

**Learning:**
- AI is excellent for scaffolding and repetitive tasks
- Manual decision-making remains crucial for architecture
- AI suggestions need validation against project requirements
- Combining AI assistance with TDD ensures code quality

## Development Approach

### Test-Driven Development (TDD)

This project strictly follows TDD principles:

1. **Red**: Write failing tests first
2. **Green**: Implement minimal code to pass tests
3. **Refactor**: Improve code while keeping tests green

Every feature was developed using this cycle, visible in the commit history.

### Clean Code Principles

- **SOLID principles**: Single responsibility, dependency injection
- **Separation of concerns**: Controller → Service → Repository
- **DRY**: Reusable validators and utilities
- **Meaningful names**: Descriptive variables and functions
- **Minimal abstractions**: No over-engineering

### Design Choices

**Backend:**
- Express app separated from server bootstrap (testability)
- Service layer for business logic (reusability)
- TypeORM for database operations (type safety)
- Middleware for cross-cutting concerns (authentication)

**Frontend:**
- Service layer for API calls (separation of concerns)
- Context API for authentication (simplicity)
- Component-based architecture (reusability)
- Protected routes component (security)

## License

ISC

## Author

Developed as a TDD kata project demonstrating full-stack development practices with AI assistance.
