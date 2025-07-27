# Mahjong Calculator Application

## Overview

This is a full-stack web application for calculating Mahjong scoring using modern web technologies. The application features a React frontend with TypeScript, an Express.js backend, and PostgreSQL database integration using Drizzle ORM. The UI is built with shadcn/ui components and styled with Tailwind CSS.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management
- **UI Framework**: shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming
- **Build Tool**: Vite with custom configuration for development and production

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **API Design**: RESTful endpoints under `/api` prefix
- **Error Handling**: Centralized error middleware with structured error responses
- **Logging**: Custom request/response logging middleware
- **Development**: Hot reloading with tsx for TypeScript execution

### Data Storage
- **Database**: PostgreSQL (configured for but not yet implemented)
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Current Storage**: In-memory storage implementation for development
- **Schema Management**: Drizzle migrations in `./migrations` directory

## Key Components

### Database Schema
Located in `shared/schema.ts`:
- **Users Table**: Basic user authentication with username/password
- **Saved Hands Table**: Stores Mahjong hands with tiles, win conditions, and metadata
- **Validation**: Zod schemas for runtime type checking and API validation

### API Endpoints
Located in `server/routes.ts`:
- `GET /api/saved-hands` - Retrieve all saved hands
- `POST /api/saved-hands` - Save a new Mahjong hand
- `DELETE /api/saved-hands/:id` - Delete a saved hand

### Core Mahjong Logic
Located in `client/src/lib/`:
- **mahjong-types.ts**: Type definitions for tiles, scoring patterns, and game states
- **mahjong-scoring.ts**: Core scoring calculation engine
- **Real-time calculation**: Scoring updates as tiles are selected

### UI Components
- **Reusable Components**: Complete shadcn/ui component library
- **Main Calculator**: Interactive Mahjong hand builder and scorer
- **Responsive Design**: Mobile-first approach with desktop enhancements

## Data Flow

1. **Tile Selection**: User selects Mahjong tiles through the UI
2. **Real-time Scoring**: MahjongScorer calculates patterns and scores immediately
3. **Hand Persistence**: Users can save hands via API to in-memory storage
4. **State Synchronization**: TanStack Query manages client-server state sync
5. **Error Handling**: Validation occurs at API boundaries using Zod schemas

## External Dependencies

### UI and Styling
- **Radix UI**: Headless component primitives for accessibility
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide React**: Icon library
- **Class Variance Authority**: Component variant management

### Development Tools
- **Vite**: Fast build tool with HMR
- **TypeScript**: Type safety across the stack
- **ESBuild**: Fast bundling for production builds
- **Replit Integration**: Development environment optimizations

### Database Integration
- **Neon Database**: Serverless PostgreSQL provider
- **Drizzle Kit**: Database migrations and schema management
- **Connect PG Simple**: PostgreSQL session store (configured but not active)

## Deployment Strategy

### Development
- **Hot Reloading**: Vite dev server with Express API proxy
- **Environment**: NODE_ENV=development with tsx for TypeScript execution
- **Database**: In-memory storage for rapid development

### Production
- **Build Process**: 
  1. Vite builds client to `dist/public`
  2. ESBuild bundles server to `dist/index.js`
- **Static Assets**: Express serves built client files
- **Database**: PostgreSQL via DATABASE_URL environment variable
- **Process**: Single Node.js process serving both API and static files

### Configuration Management
- **Environment Variables**: DATABASE_URL for PostgreSQL connection
- **Type Safety**: Shared types between client and server via `shared/` directory
- **Path Aliases**: Clean imports using TypeScript path mapping

### Recent Changes (January 2025)

- **Kong Support**: Implemented proper Hong Kong mahjong kong (槓) handling
  - Auto-detection when 4 identical tiles selected
  - Dynamic tile limit adjustment (14 + number of kongs)
  - Visual indicators with orange highlighting and "K" badges
  - Concealed kongs: No faan points (authentic HK rules)
  - Exposed kongs: 1 faan each (when implemented)
- **Scoring Accuracy**: Updated all patterns to authentic Hong Kong faan values
  - All Chows: 1 faan
  - All Pongs/Kongs: 3 faan
  - Three Kongs: 3 faan
  - All Suit and Honors: 3 faan
  - One Suit Only: 6 faan
  - Little Three Dragons: 4 faan
  - Seven Pairs: 4 faan
  - Three Concealed Pongs + Kongs: 3 faan
- **Enhanced Pattern Detection**: Added detection for Little Three Dragons and Three Concealed Pongs
- **Payment System**: Implemented discard player double payment rules
- **UI Improvements**: Concealed hand checkbox as independent condition

### Key Architectural Decisions

1. **Monorepo Structure**: Single repository with shared types reduces complexity
2. **In-Memory Development**: Faster iteration without database setup requirements
3. **Real-time Scoring**: Enhanced UX through immediate feedback with kong detection
4. **Type-First Design**: Zod schemas ensure runtime type safety
5. **Component Library**: shadcn/ui provides consistent, accessible UI patterns
6. **Authentic Scoring**: Implements genuine Hong Kong mahjong rules accurately

The application prioritizes developer experience with fast builds, type safety, and hot reloading while maintaining production readiness through proper error handling, validation, and deployment configuration.