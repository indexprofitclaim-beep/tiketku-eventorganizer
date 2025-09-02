# Overview

EventPro is a comprehensive event management system built as a full-stack web application. The platform enables users to create, manage, and track events with attendee registration capabilities. It provides a dashboard for event analytics, calendar views, and attendee management. The application features a modern React frontend with TypeScript, a Node.js/Express backend, and PostgreSQL database integration using Drizzle ORM.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The client-side application is built with React 18 and TypeScript, using Vite as the build tool and development server. The UI framework is based on shadcn/ui components with Radix UI primitives for accessibility and consistent design patterns. Tailwind CSS provides utility-first styling with custom CSS variables for theming.

**Routing**: Implemented using Wouter, a lightweight client-side router that handles navigation between dashboard, events, calendar, and attendees pages.

**State Management**: TanStack React Query manages server state, API calls, and caching. Form state is handled by React Hook Form with Zod schema validation.

**Component Architecture**: Follows a modular structure with reusable UI components in `/components/ui/`, feature-specific components in `/components/events/` and `/components/layout/`, and page components in `/pages/`.

## Backend Architecture
The server runs on Node.js with Express framework, structured as a REST API with clear separation of concerns.

**API Layer**: Express routes handle HTTP requests with proper error handling and response formatting. The routing system is modular with endpoints for events and attendees management.

**Storage Layer**: Abstracted through an `IStorage` interface with a memory-based implementation (`MemStorage`) for development. The interface supports full CRUD operations for events and attendees.

**Data Validation**: Zod schemas validate incoming requests and ensure type safety between frontend and backend.

## Database Design
PostgreSQL database with Drizzle ORM provides type-safe database operations and migrations.

**Events Table**: Stores event details including title, description, category, date, duration, location, capacity, ticket pricing, and status tracking.

**Attendees Table**: Links to events via foreign key relationship, storing attendee information and registration status.

**Schema Management**: Drizzle configuration enables automatic migrations and type generation from schema definitions.

## Development and Build System
**Development**: Vite provides fast development server with hot module replacement. TypeScript configuration supports path mapping for clean imports and strict type checking.

**Production Build**: Vite builds the frontend assets while esbuild bundles the backend server code. Static assets are served from the Express server in production.

**File Upload Support**: Integration with Uppy file upload library and Google Cloud Storage for handling event images and attachments.

# External Dependencies

## UI and Styling
- **shadcn/ui & Radix UI**: Component library providing accessible, customizable UI primitives
- **Tailwind CSS**: Utility-first CSS framework for responsive design
- **Lucide React**: Icon library for consistent iconography

## Database and ORM
- **PostgreSQL**: Primary database using Neon Database as the serverless provider
- **Drizzle ORM**: Type-safe ORM with automatic migration support

## File Storage
- **Google Cloud Storage**: Cloud storage service for event images and file uploads
- **Uppy**: Modern file uploader with progress tracking and cloud storage integration

## Development Tools
- **Vite**: Fast build tool and development server
- **TypeScript**: Static type checking for both frontend and backend
- **ESBuild**: Fast bundler for production server builds

## Form and Data Management
- **React Hook Form**: Performant form library with minimal re-renders
- **Zod**: Schema validation library for runtime type checking
- **TanStack React Query**: Server state management and data fetching

## Utilities
- **date-fns**: Date manipulation and formatting utilities
- **clsx & tailwind-merge**: Utility functions for conditional CSS classes