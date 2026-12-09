# Doctor Tracker — Frontend

- **Live Frontend:** https://identio.me
- **Live Backend API:** https://api.identio.me
- **Admin Demo Credentials:** `admin@identio.me` / `Admin@123456`

## Description
Doctor Tracker is a modern, responsive administrative web application built with Next.js (App Router + SSR), TypeScript, Tailwind CSS, TanStack Query, and Recharts. It enables authenticated admins to manage doctors, assign and edit patients, and monitor real-time healthcare analytics through interactive charts.

## Setup Guide
1. Clone the repository:
   ```bash
   git clone https://github.com/aaliahammedpriom/doctor-tracker-frontend.git
   cd doctor-tracker-frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_API_URL`:
   ```bash
   cp .env.example .env.local
   ```
4. Run in development:
   ```bash
   npm run dev
   ```
5. Build and start in production:
   ```bash
   npm run build
   npm start
   ```

## System Architecture
- **Next.js App Router + SSR**: Edge `middleware.ts` protects `/dashboard`, `/doctors`, and `/patients` on the server; `/dashboard` fetches initial analytics via `serverFetch` (`cookies()`) and hydrates `DashboardClient`.
- **Auth & API Layer**: `src/lib/api.ts` attaches `Authorization: Bearer <token>` and `credentials: "include"` to all requests, automatically redirecting to `/login` on `401`.
- **State, Caching & Performance**: `@tanstack/react-query` manages server state and cache invalidation; 300ms search debouncing prevents unnecessary re-renders and API calls; 5-breakpoint global CSS rules in `globals.css` ensure consistent responsive UI.
- **Data Visualization**: `recharts` renders interactive BarChart (Patients per Doctor) and LineChart (Last 30 Days).

## Technical Decisions
1. **TanStack Query over Redux/Context API**: Server state (doctors, patients, dashboard stats) requires caching, background refetching, and query invalidation after mutations; TanStack Query handles this out of the box with minimal boilerplate.
2. **Centralized 5-Breakpoint Global CSS & Search Debouncing**: Defining typography (`h1`–`h3`, `p`, `label`) and layout classes (`.dt-card`, `.dt-input`, `.dt-sidebar`) in `globals.css` across 5 responsive breakpoints eliminates inline style duplication, while 300ms debouncing prevents redundant API calls per keystroke.

## Visual Evidence

### Dashboard
| Desktop | Mobile |
| :---: | :---: |
| ![Dashboard Desktop](./screenshots/dashboard-desktop.png) | ![Dashboard Mobile](./screenshots/dashboard-mobile.png) |

### Doctors
| Desktop | Mobile |
| :---: | :---: |
| ![Doctors Desktop](./screenshots/doctors-desktop.png) | ![Doctors Mobile](./screenshots/doctors-mobile.png) |

### Patients
| Desktop | Mobile |
| :---: | :---: |
| ![Patients Desktop](./screenshots/patients-desktop.png) | ![Patients Mobile](./screenshots/patients-mobile.png) |

### Loading & Mobile Navigation
| Heartbeat Loading | Mobile Hamburger Menu | Favicon |
| :---: | :---: | :---: |
| ![Heartbeat Loading](./screenshots/loading.png) | ![Mobile Menu](./screenshots/mobile-menu.png) | ![Doctor Tracker Favicon](./src/app/icon.svg) |
