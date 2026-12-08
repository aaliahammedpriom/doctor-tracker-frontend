# Doctor Tracker — Frontend

## Description
Doctor Tracker is a modern, responsive administrative web application built with Next.js (App Router), TypeScript, Tailwind CSS, React Query, and Recharts. It enables authenticated admins to manage doctors, assign and edit patients, and monitor real-time healthcare analytics through interactive charts.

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
- **Next.js App Router**: Pages for `/login`, `/dashboard`, `/doctors`, `/doctors/[id]`, and `/patients`.
- **Auth & API Layer**: `src/lib/api.ts` attaches `Authorization: Bearer <token>` and `credentials: "include"` to all requests, automatically redirecting to `/login` on `401`.
- **State & Caching**: `@tanstack/react-query` manages server state, caching, and automatic invalidation across mutations.
- **Data Visualization**: `recharts` renders responsive BarChart (Patients per Doctor) and LineChart (Last 30 Days).

## Technical Decisions
1. **React Query over Redux/Context API**: Server state (doctors, patients, dashboard stats) requires caching, background refetching, and query invalidation after mutations; React Query handles this out of the box with minimal boilerplate.
2. **Separate Frontend & Backend Repositories**: Keeping Next.js and Express in independent repositories allows independent CI/CD pipelines, cleaner scaling, and direct deployment to `identio.me` and `api.identio.me`.
