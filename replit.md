# Overview

VehicleTrack is a full-stack web application for managing vehicle fleets and tracking financial transactions. Built with React and Express.js, it provides a comprehensive dashboard for vehicle management, expense/income tracking, and profit analysis. The application follows a modern stack with TypeScript, TailwindCSS for styling, and PostgreSQL for data persistence.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with Vite as the build tool for fast development and optimized production builds
- **Routing**: Wouter for lightweight client-side routing with support for navigation between Dashboard, Vehicles, Transactions, and Reports pages
- **State Management**: TanStack Query (React Query) for server state management, caching, and data synchronization
- **UI Components**: shadcn/ui component library built on Radix UI primitives for accessible, customizable components
- **Styling**: TailwindCSS with CSS variables for theming support and responsive design
- **Forms**: React Hook Form with Zod validation for type-safe form handling
- **Type Safety**: Full TypeScript implementation with shared schema validation between frontend and backend

## Backend Architecture
- **Framework**: Express.js with Node.js for RESTful API services
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations and schema management
- **Validation**: Zod schemas shared between client and server for consistent data validation
- **API Design**: RESTful endpoints following standard HTTP methods for CRUD operations on vehicles and transactions
- **Error Handling**: Centralized error handling middleware with structured error responses
- **Development**: Hot reload support with Vite integration for seamless full-stack development

## Data Layer
- **ORM**: Drizzle ORM with PostgreSQL adapter for type-safe database queries
- **Schema**: Centralized schema definitions in shared directory for vehicles and transactions tables
- **Migrations**: Drizzle Kit for database schema migrations and version control
- **Relationships**: Proper foreign key relationships between vehicles and transactions with cascade delete support
- **Enums**: PostgreSQL enums for vehicle status and transaction types ensuring data integrity

## Authentication & Security
- **Session Management**: Express sessions with PostgreSQL session store for persistent user sessions
- **CORS**: Configured for cross-origin requests in development environment
- **Input Validation**: Server-side validation using Zod schemas to prevent malicious data
- **SQL Injection Protection**: Parameterized queries through Drizzle ORM

## Development Environment
- **Build System**: Vite for frontend bundling with React plugin and TypeScript support
- **Code Quality**: TypeScript for static type checking across the entire application
- **Path Aliases**: Configured import aliases for clean module resolution
- **Hot Reload**: Development server with automatic refresh on file changes

# External Dependencies

## Database Services
- **Neon Database**: Serverless PostgreSQL database with connection pooling via @neondatabase/serverless
- **Session Storage**: connect-pg-simple for PostgreSQL-backed session persistence

## UI Framework
- **Radix UI**: Comprehensive set of unstyled, accessible UI primitives including dialogs, forms, navigation, and data display components
- **TailwindCSS**: Utility-first CSS framework with PostCSS for processing and autoprefixer for browser compatibility
- **Lucide React**: Icon library for consistent iconography throughout the application

## Development Tools
- **Vite**: Frontend build tool with plugins for React development and Replit integration
- **TypeScript**: Static type checking with strict configuration for enhanced code reliability
- **ESBuild**: Fast JavaScript bundler for production builds

## Validation & Forms
- **Zod**: Schema validation library for runtime type checking and form validation
- **React Hook Form**: Performant forms library with minimal re-renders and built-in validation
- **@hookform/resolvers**: Integration between React Hook Form and Zod for seamless validation

## Utility Libraries
- **date-fns**: Date manipulation and formatting utilities
- **clsx & class-variance-authority**: Conditional class name utilities for dynamic styling
- **nanoid**: Cryptographically secure ID generation for database records