# replit.md

## Overview

This is a venue onboarding application built with a React frontend and Express backend. The system allows users to create and manage venues, spaces within venues, and scenes within spaces. It supports file uploads for images and documents related to venue management.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **Form Handling**: React Hook Form with Zod validation via @hookform/resolvers
- **Build Tool**: Vite with React plugin

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Runtime**: Node.js with tsx for development, esbuild for production bundling
- **API Pattern**: RESTful JSON API endpoints under `/api/*`
- **File Uploads**: Multer middleware with disk storage in `uploads/` directory
- **Development Server**: Vite dev server integrated with Express for HMR

### Data Layer
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Database**: PostgreSQL (via Neon serverless driver @neondatabase/serverless)
- **Schema Location**: `shared/schema.ts` - shared between frontend and backend
- **Schema Validation**: drizzle-zod for generating Zod schemas from Drizzle tables
- **Migrations**: Drizzle Kit with output to `migrations/` directory

### Project Structure
- `client/` - React frontend application
  - `src/components/ui/` - shadcn/ui components
  - `src/pages/` - Page components
  - `src/hooks/` - Custom React hooks
  - `src/lib/` - Utility functions and query client
- `server/` - Express backend
  - `index.ts` - Server entry point
  - `routes.ts` - API route definitions
  - `storage.ts` - Data storage interface (in-memory implementation)
  - `vite.ts` - Vite dev server integration
- `shared/` - Shared code between frontend and backend
  - `schema.ts` - Drizzle database schema and Zod validation schemas

### Key Design Decisions

1. **Shared Schema Approach**: Database schemas and validation types are defined once in `shared/schema.ts` and used by both frontend and backend, ensuring type consistency.

2. **Storage Abstraction**: The `IStorage` interface in `server/storage.ts` allows swapping between in-memory storage (current) and database-backed storage without changing route handlers.

3. **Component Library**: Using shadcn/ui provides accessible, customizable components while keeping full control over the source code in `components/ui/`.

4. **Path Aliases**: TypeScript path aliases (`@/*` for client, `@shared/*` for shared) simplify imports across the codebase.

## External Dependencies

### Database
- **PostgreSQL**: Primary database via Neon serverless driver
- **Connection**: Requires `DATABASE_URL` environment variable

### Key NPM Packages
- `@neondatabase/serverless` - Neon PostgreSQL driver
- `drizzle-orm` / `drizzle-kit` - Database ORM and migrations
- `@tanstack/react-query` - Server state management
- `multer` - File upload handling
- `zod` - Runtime validation
- Radix UI primitives (various `@radix-ui/*` packages) - Accessible UI components

### File Storage
- Local disk storage in `uploads/` directory
- Served statically via Express at `/uploads/*`