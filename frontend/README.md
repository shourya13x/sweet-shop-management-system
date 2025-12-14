# Sweet Shop Management System - Frontend

A React TypeScript frontend application for the Sweet Shop Management System.

## Features

- **Authentication**
  - User login
  - User registration
  - JWT token management
  - Protected routes

- **Sweets Dashboard**
  - List all available sweets
  - Search by name, category, and price range
  - Purchase sweets (decreases quantity)
  - Real-time stock updates

- **Admin Features**
  - Add new sweets
  - Update sweet details
  - Delete sweets
  - Restock sweets

## Tech Stack

- React 19
- TypeScript
- React Router DOM
- Axios
- Vite

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file (optional, defaults to `http://localhost:3000`):
```bash
VITE_API_URL=http://localhost:3000
```

3. Start the development server:
```bash
npm run dev
```

4. Build for production:
```bash
npm run build
```

## Project Structure

```
frontend/
├── src/
│   ├── components/      # Reusable components
│   │   ├── SweetCard.tsx
│   │   ├── AddSweetModal.tsx
│   │   ├── EditSweetModal.tsx
│   │   ├── RestockModal.tsx
│   │   └── ProtectedRoute.tsx
│   ├── config/         # Configuration files
│   │   └── api.ts      # Axios setup with interceptors
│   ├── context/        # React context
│   │   └── AuthContext.tsx
│   ├── pages/          # Page components
│   │   ├── Login.tsx
│   │   ├── Register.tsx
│   │   └── Dashboard.tsx
│   ├── services/       # API service layer
│   │   ├── auth.service.ts
│   │   └── sweets.service.ts
│   ├── App.tsx         # Main app component
│   └── main.tsx        # Entry point
```

## API Integration

The frontend uses Axios with interceptors to:
- Automatically attach JWT tokens to requests
- Handle 401/403 responses by redirecting to login
- Manage authentication state

## Authentication Flow

1. User registers/logs in
2. JWT token is stored in localStorage
3. Token is attached to all API requests via Axios interceptor
4. User info is stored in AuthContext
5. Protected routes check authentication status

## Role-Based Access

- **USER**: Can view sweets, search, and purchase
- **ADMIN**: All USER permissions + add, edit, delete, and restock sweets

## Development

The app runs on `http://localhost:5173` by default (Vite dev server).

Make sure the backend API is running on `http://localhost:3000` (or update `.env` file).
