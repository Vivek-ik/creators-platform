# Creators.app — Booking & Creator Workspace

A React + TypeScript frontend implementing the supplied Creators.app signup references and booking dashboard flow.

## Stack
- React 18 + TypeScript + Vite
- Tailwind CSS 3
- Redux Toolkit + React Redux
- React Router
- Lucide icons

## Run locally
Requires Node.js 18+.

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
npm run preview
```

## Routes
- `/auth` — email/mobile signup and sign-in, password, OTP, profile setup
- `/` — creator dashboard overview
- `/bookings` — searchable and filterable booking management, CSV export, booking details, cancellation and create booking
- `/availability` — weekly hours, timezone and booking preferences
- `/services` — service list, create/edit and activate/deactivate
- `/settings` — profile, booking preferences and notifications
- `/book/:username` — public booking request flow

## State management
Redux Toolkit stores auth and bookings state. Booking CRUD/status updates, filters and selected booking are centralized in slices. Service catalog and availability form state are currently local to their feature screens.

## Demo credentials and behavior
- Existing account demo password: `Creator@2026`
- Mobile OTP demo code: `482916`
- For the profile username validation demo, change the default `aanya` username to another value.
- Authentication, OTP delivery, payment collection, calendar synchronization, transactional email and persistent database storage are not connected. The current frontend stores changes in Redux memory for the active browser session.

## Engineering notes
The project uses reusable UI primitives, typed Redux hooks, feature slices, route-level pages, modal components, accessible labels and responsive layouts. Seeded booking data is sample data for demonstrating the booking dashboard.
