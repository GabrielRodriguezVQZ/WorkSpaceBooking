# WorkSpace Booking

A Single Page Application (SPA) for managing workspace reservations within a company. Built with Vanilla JavaScript and Vite.

## Description

WorkSpace Booking allows employees to reserve company spaces (meeting rooms, private offices, coworking areas, auditoriums) and administrators to manage all reservations. It features role-based access control, session persistence, and full CRUD operations via a REST API.

## Technologies Used

- **Vite** – Build tool and dev server
- **Vanilla JavaScript (ES Modules)** – No framework, pure JS SPA
- **TailwindCSS v3** – Utility-first styling with dark mode support
- **json-server** – Mock REST API
- **Hash-based routing** – SPA navigation via `window.location.hash`
- **localStorage** – Session and dark mode persistence

## Installation

```bash
git clone <repo-url>
cd workspace-booking
npm install
```

## Running the Project

### Run everything (API + frontend):
```bash
npm run start
```

### Or run separately:

**Start json-server (API):**
```bash
npm run server
# Runs on http://localhost:3001
```

**Start Vite dev server (frontend):**
```bash
npm run dev
# Runs on http://localhost:5173
```

## Running json-server

json-server reads from `db.json` and exposes:

| Resource | Endpoint |
|----------|----------|
| Users | `GET/POST /users` |
| Spaces | `GET/POST/PUT/DELETE /spaces` |
| Reservations | `GET/POST/PUT/PATCH/DELETE /reservations` |

## Test Users

| Role | Email | Password |
|------|-------|----------|
| admin | admin@riwi.com | admin123 |
| user | juan@riwi.com | user123 |
| user | maria@riwi.com | user123 |

## Project Structure

```
workspace-booking/
├── db.json                    # json-server database
├── index.html                 # SPA entry point
├── package.json
├── tailwind.config.js
├── postcss.config.js
└── src/
    ├── main.js                # Bootstrap: dark mode + router init
    ├── style.css              # Tailwind directives + component classes
    ├── auth/
    │   └── session.js         # localStorage session management
    ├── router/
    │   └── router.js          # Hash-based router with auth guards
    ├── services/
    │   └── api.js             # All API calls (fetch-based)
    ├── components/
    │   ├── navbar.js          # Navigation bar with logout + dark toggle
    │   └── reservationModal.js # Create/edit reservation modal
    ├── views/
    │   ├── login.js           # Login page
    │   ├── dashboard.js       # Stats dashboard
    │   ├── reservations.js    # User's own reservations
    │   ├── adminReservations.js # Admin: all reservations management
    │   ├── spaces.js          # Admin: spaces CRUD
    │   └── users.js           # Admin: users directory
    └── utils/
        └── toast.js           # Toast notification system
```

## Role Permissions

### Admin
- View, create, edit, delete **all** reservations
- Approve or reject reservations
- Full CRUD on spaces
- View all registered users
- Access to all admin modules

### User
- Create reservations
- View **only their own** reservations
- Edit reservations in **pending** status
- Cancel their own reservations
- Cannot access admin modules

## Route Protection

| Route | Auth Required | Admin Required |
|-------|--------------|----------------|
| `#/login` | No | No |
| `#/dashboard` | Yes | No |
| `#/reservations` | Yes | No |
| `#/admin/reservations` | Yes | Yes |
| `#/admin/spaces` | Yes | Yes |
| `#/admin/users` | Yes | Yes |

Unauthenticated users are redirected to `#/login`. Users with `user` role who attempt to access admin routes receive an "Access denied" toast and are redirected to the dashboard.

## Technical Decisions

1. **Hash-based routing** over History API to avoid server-side configuration requirements in development. Each route maps to a view renderer function.

2. **Auth guard as a middleware function** inside the router — checks session and role before rendering any view, simulating a guard pattern.

3. **Session stored in localStorage** so the session persists across page refreshes. Only safe user data (no password) is stored.

4. **Modular architecture** — each view is a self-contained async function that renders HTML, binds events, and fetches its own data. No global state mutation.

5. **Conflict detection** on the client before POST/PUT — prevents double-booking the same space at overlapping times.

6. **Dark mode** uses Tailwind's `class` strategy, toggled on `<html>` and persisted in localStorage.

## Bonus Features Implemented

- ✅ Toast notifications system
- ✅ Dark mode toggle
- ✅ Reservation search and status filter
- ✅ Date filter for admin reservations
- ✅ Dashboard with statistics (total, pending, approved, available spaces)
- ✅ Space management module (full CRUD, enable/disable)
- ✅ Users directory (admin only)
- ✅ Conflict detection (no duplicate bookings)
