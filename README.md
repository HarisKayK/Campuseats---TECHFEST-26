# TECHFEST 2026 CUSIT WEB DEV CHALLENGE

## CampusEats

A canteen ordering app. Students order food online, the kitchen prepares it and marks it ready for pickup.

**Live demo:** https://campuseats.ethiodeploy.app

## MEMBERS:

1. Syed Haris Kakakhel (Lead developer)
2. Muhammad Huzaifa Yousafzai
3. Muhammad Mustafa Awan
4. Khalil Ahmad

## STACK:

- **Frontend:** React 18 + Vite + React Router
- **Backend:** Node.js + Express (REST API)
- **Database:** MySQL (`mysql2`, plain SQL)
- **Auth:** JWT tokens, passwords hashed with bcrypt

## AI

Claude

## DATABASE

MySQL (tables: `users`, `menu_items`, `orders`, `order_items`, `newsletter_subscribers`)

## ADMIN LOGIN

- Email: `admin@campuseats.com`
- Password: `admin123`

## HOW TO RUN

Needs Node.js 18+ and a running MySQL (or MariaDB) server.

```bash
# 1. Backend: install, configure, create the database and seed it
cd server
npm install
cp .env.example .env     # open .env and set DB_HOST, DB_PORT, DB_USER, DB_PASSWORD for your MySQL
npm run seed             # creates database "campuseats", tables, 10 menu items and the admin account

# 2. Frontend: install and build
cd ../client
npm install
npm run build

# 3. Start everything on ONE port
cd ../server
npm start                # open http://localhost:5000
```

When the server starts it prints `Database connected`. If it prints a `Cannot reach MySQL` warning instead,
start MySQL (or your database container) and check `DB_HOST` / `DB_PORT` in `server/.env`, then restart.
Use `DB_HOST=127.0.0.1` rather than `localhost` to avoid IPv6 connection problems.

Development mode with hot reload (two terminals): `cd server && npm run dev` and `cd client && npm run dev`
(open http://localhost:5173).

## DATABASE SETUP

`server/db/schema.sql` has the tables. `npm run seed` (`server/db/seed.js`) creates the database,
the tables, the 10 menu items and the admin account. It is safe to run again.

## FEATURES

**Student:** sign up / log in, menu with category filter and search, sold-out items greyed out and not
orderable, cart with quantities, order with pickup time (12:00 - 3:00 PM), order number (CE-1001...) and live
status (auto-refresh every 5 seconds), own order history.

**Admin:** protected admin pages (blocked in the backend too), add / edit / delete menu items, sold-out switch,
live orders list (newest first) with status filter, one-click status updates
(Pending -> Preparing -> Ready -> Collected).

## SECURITY NOTES

- Passwords are hashed with bcrypt, never stored as plain text.
- Every admin API route goes through `requireAuth` then `requireAdmin` middleware.
- Students can only read their own orders (the query uses the user id from the token).
- Prices and totals are calculated on the server from the database, never trusted from the browser.
- A new account is always a `student`; the role is never read from the request.
- All forms are validated on the backend (empty names, bad email, duplicate email, negative prices,
  pickup time range, quantities).

## API SUMMARY

| Method              | Path                                 | Who                         |
| ------------------- | ------------------------------------ | --------------------------- |
| POST                | /api/auth/signup, /api/auth/login    | anyone                      |
| GET                 | /api/auth/me                         | logged in                   |
| GET                 | /api/menu                            | anyone                      |
| POST                | /api/orders                          | logged in                   |
| GET                 | /api/orders                          | logged in (own orders only) |
| GET                 | /api/admin/orders?status=            | admin                       |
| PATCH               | /api/admin/orders/:id/status         | admin                       |
| POST / PUT / DELETE | /api/admin/menu, /api/admin/menu/:id | admin                       |
| PATCH               | /api/admin/menu/:id/availability     | admin                       |
| POST                | /api/newsletter                      | anyone                      |
