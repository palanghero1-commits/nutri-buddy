# Nutri-Track

Nutri-Track is a responsive child nutrition and growth tracking system for Barangay Tinampa-an Health Center, Cadiz City. It provides separate portals for guardians, Barangay Health Workers (BHWs), and administrators, with role-scoped access to shared child, meal, vitamin, and growth records.

## Features

### Guardian portal

- Manage a separate guardian profile and linked child profiles.
- View child growth and nutrition history.
- Log meals and review meal history.
- Record vitamins and additional food given outside meal entries.
- Meal entries estimate calories, protein, carbohydrates, and fat from the selected foods and serving amount.

### BHW portal

- View children assigned to the BHW's area, using the area selector on the Children page and child cards.
- Review child profiles, growth records, meals, and alerts.
- Add vitamin and additional-food records.
- Edit vitamin records and review vitamin history.
- Access reports for the BHW's account scope.

### Admin portal

- Dashboard, children, guardians, BHW management, alerts, and reports.
- View child profiles and their related guardian profiles separately.
- Review and manage nutrition records, including vitamin history and edits.
- Access system-wide reports.

### Shared system behavior

- Names and applicable text entered through the system are normalized to uppercase.
- Meal preparation notes are saved with meal records.
- Growth, meal, vitamin, additional-food, and guardian data are stored in the configured database and shared according to role permissions.
- Layouts adapt for desktop and mobile screens.

## Technology

- React 18, TypeScript, Vite, Tailwind CSS, and React Router
- Recharts for growth and nutrition charts
- Node.js API server
- MySQL by default; a Supabase/PostgreSQL provider is also available

## Requirements

- Node.js and npm
- MySQL 8 or compatible MySQL service for the default provider, or a configured Supabase project

## Run locally with MySQL

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and configure the database connection:

   ```dotenv
   API_PORT=3001
   MYSQL_HOST=localhost
   MYSQL_PORT=3306
   MYSQL_USER=root
   MYSQL_PASSWORD=
   MYSQL_DATABASE=nutri_buddy
   MYSQL_CONNECTION_LIMIT=10
   SEED_DEMO_NUTRITION_DATA=false
   ```

   MySQL must be running. The configured MySQL account needs permission to create the database, or create it manually first:

   ```sql
   CREATE DATABASE nutri_buddy CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```

3. **Update/verify the database schema before using the app:**

   ```bash
   npm run db:check
   ```

   This command connects to the configured MySQL database, creates missing tables and adds the current feature columns, then performs a temporary write/read/delete check. It does not reset existing application records. The API also ensures the schema when it starts, but clients pulling an update should run `npm run db:check` explicitly before deploying or using the updated app.

4. Start the development servers:

   ```bash
   npm run dev
   ```

   - Web app: `http://localhost:8080`
   - API: `http://localhost:3001`

5. Build and run the production app locally:

   ```bash
   npm run build
   npm run start
   ```

## Updating the database after pulling changes

**Every client should update the database after pulling a version that changes the schema, before using the updated application.** Back up production data first.

### MySQL

After pulling and installing dependencies, check `.env` points to the intended database, then run:

```bash
npm run db:check
```

This applies the current additive, idempotent MySQL schema setup and verifies basic database operations. Do not run `npm run db:reset-demo` on a database containing data you need; that command deletes nutrition and growth demo records.

### Supabase / PostgreSQL

For an existing Supabase database, open the Supabase SQL Editor and apply the files in `supabase/migrations/` in filename order. The current migrations add separate guardian profiles and meal preparation notes, normalize existing applicable text to uppercase, and add vitamin/additional-food records. Review and back up the target database before applying schema/data migrations.

For a new Supabase database, use `supabase/schema.sql` as the initial schema instead of replaying migrations intended for an existing database. Configure the provider and server-side Supabase credentials according to the deployment environment. Never expose a Supabase `service_role` key in frontend variables or commit secrets.

## Demo accounts

If demo accounts are enabled/seeded in the configured environment, the default administrator is:

- Email: `admin@nutritrack.gov.ph`
- Password: `admin123`

Change demo credentials before exposing a deployment to users. Guardian accounts can be created through the registration flow; BHW accounts are managed by an administrator.

## Useful commands

```bash
npm run dev          # Start API and Vite development servers
npm run db:check     # Ensure/check the MySQL schema and connection
npm run db:reset-demo # Remove demo child, meal, and growth records
npm run build        # Build the web app
npm run preview      # Preview the Vite build
npm run start        # Start the Node API/production server
npm run test         # Run the automated test suite
```

## Project layout

```text
src/
  components/       Shared layouts, route guards, and UI components
  hooks/            Authentication and nutrition data providers
  lib/              API clients, nutrition calculations, and utilities
  pages/            Guardian, BHW, admin, and public pages
  App.tsx           Route definitions and role-protected routes
server.mjs          Node API, authorization, and database operations
scripts/db-utils.mjs MySQL schema setup and database utilities
database.schema.sql MySQL schema reference
supabase/
  schema.sql        Initial PostgreSQL schema
  migrations/       Incremental PostgreSQL schema/data migrations
```

## Data and access notes

- MySQL is the default local provider. `server-entry.mjs` selects the configured provider for the runtime.
- The server enforces role and account/area scope for protected operations; hiding a menu item alone is not the access control.
- Reports are available to administrators and BHWs, not guardians.
- Guardian profile data is stored independently from child profile data; child records link to a guardian profile where available.
- `npm run db:reset-demo` is a destructive demo-data utility. It is not a migration command.

## Production readiness

The application has working role-scoped workflows and database-backed records, but a successful build alone does not make a deployment production-ready. Before production, configure secure deployment secrets, replace demo credentials, use HTTPS, review authentication/session hardening and database access policies, back up the database, and validate the deployment environment and migration process.
