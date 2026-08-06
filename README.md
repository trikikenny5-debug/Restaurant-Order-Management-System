# Ticket Rail — Restaurant Order Management System

A full restaurant platform: a public-facing site for browsing the menu and booking a table,
plus a private staff back-office for managing the menu, taking orders, and tracking sales.
Originally built for the Pixelium Summer Internship 2026 project brief, and expanded well
beyond the original scope.

## Tech Stack
- **Backend:** Node.js + Express, MySQL (via `mysql2`), JWT authentication, `multer` for photo uploads
- **Frontend:** HTML, CSS, vanilla JavaScript, Bootstrap 5, Chart.js (dashboard charts)

## What's included

### Public (no login required)
- **Homepage** — hero, "Exquisite Cuisine" teaser cards, an atmosphere banner, a quick-reserve strip
- **Menu** (`menu.html`) — browse dishes grouped by category, with photos, descriptions, search, and category filters
- **Reserve a Table** (`reservation.html`) — book a table; checks the restaurant's hours and table availability in real time
- **Cancel a Reservation** (`cancel-reservation.html`) — a client can cancel their own booking using their reservation ID + phone number

### Staff-only (private, JWT-protected)
- **Manage Menu** (`dishes.html`) — full dish CRUD with photo upload
- **Orders** (`orders.html`) — take orders, track status (Pending → In Progress → Completed), view line items
- **Reservations** (`manage-reservations.html`) — see all incoming bookings, confirm or cancel them
- **Dashboard** (`dashboard.html`) — total orders, revenue, best-seller, plus charts: 7-day revenue trend, order status breakdown, top-selling dishes

### Staff access is intentionally hidden
There is **no visible "Staff Login" link anywhere on the public site**. Staff sign in at a
private, unlisted URL instead: `frontend/staff-portal.html` (bookmark it locally). This is
basic obscurity — hiding the entry point — not real security on its own. The actual protection
is still the JWT check on every staff-only page and API route.

## Business rules worth knowing
- **Operating hours:** 10:00 AM – 12:00 AM (midnight), enforced server-side. Booking outside these hours is rejected with a clear error, regardless of what the frontend allows through.
- **Table capacity:** a maximum of 6 reservations per exact date+time slot (`MAX_TABLES_PER_SLOT` in `backend/routes/reservations.js`) — booking a 7th at the same slot is rejected.
- **No past bookings:** a reservation's date *and* time must be in the future — "today" is fine, but not "today at a time that's already passed."
- **Passwords** are hashed with `bcrypt`; login tokens expire after 2 hours.
- **Single staff role** — every logged-in staff account has full access to menu, orders, and reservations (no admin/staff split), per the original brief's scope.

## Project Structure
```
pixelium-restaurant/
├── backend/
│   ├── config/db.js              # MySQL connection pool
│   ├── middleware/auth.js        # JWT verification middleware
│   ├── utils/validate.js         # shared input-validation helpers
│   ├── uploads/                  # uploaded dish photos land here (gitignored)
│   ├── routes/
│   │   ├── auth.js               # register/login
│   │   ├── dishes.js             # dish CRUD, search/filter, photo upload
│   │   ├── orders.js             # order creation (with DB transaction), status, history
│   │   ├── dashboard.js          # stats + chart data
│   │   ├── public.js             # public read-only menu endpoint (no auth)
│   │   └── reservations.js       # booking, cancellation, availability, staff management
│   ├── schema.sql                # DB schema + seed data (real dishes + photos)
│   ├── server.js
│   ├── package.json
│   └── .env.example
└── frontend/
    ├── index.html                        # public homepage
    ├── menu.html                         # public menu
    ├── reservation.html                  # public booking form
    ├── cancel-reservation.html           # public cancellation form
    ├── staff-portal.html                 # private staff login
    ├── staff-register.html               # private staff registration
    ├── dishes.html / orders.html         # staff: menu + order management
    ├── dashboard.html                    # staff: stats + charts
    ├── manage-reservations.html          # staff: reservation management
    ├── images/                           # dish/decor photos used across the site
    ├── css/style.css                     # the whole design system, in one file
    └── js/ (api.js, auth.js, toast.js, dishes.js, orders.js, dashboard.js,
             menu-public.js, reservation.js, cancel-reservation.js,
             manage-reservations.js, falling-stars.js)
```

## Setup

### 1. Database
```bash
mysql -u root -p < backend/schema.sql
```
Already have a database from an earlier version of this project? Run these migrations
instead of re-creating everything:
```sql
USE restaurant_db;
ALTER TABLE dishes ADD COLUMN image_url VARCHAR(255) AFTER category;
CREATE TABLE IF NOT EXISTS reservations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customer_name VARCHAR(100) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  party_size INT NOT NULL DEFAULT 2,
  reservation_date DATE NOT NULL,
  reservation_time TIME NOT NULL,
  notes VARCHAR(255),
  status ENUM('Pending', 'Confirmed', 'Cancelled') DEFAULT 'Pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 2. Backend
```bash
cd backend
npm install
cp .env.example .env
# edit .env with your MySQL password, port (if not 3306), and a random JWT_SECRET
npm run dev
```
API runs at `http://localhost:5000`.

### 3. Frontend
No build step — plain HTML/CSS/JS. Open `frontend/index.html` directly in a browser,
or serve it with a simple static server:
```bash
cd frontend
npx serve .
```

## API Endpoints

| Method | Route | Auth | Description |
|---|---|---|---|
| POST | /api/auth/register | No | Create a staff account |
| POST | /api/auth/login | No | Get a JWT |
| GET | /api/public/dishes?search=&category= | No | Public menu listing |
| GET | /api/dishes?search=&category= | Yes | Staff: list/search/filter dishes |
| GET | /api/dishes/:id | Yes | Get one dish |
| POST | /api/dishes | Yes | Create a dish |
| PUT | /api/dishes/:id | Yes | Update a dish |
| DELETE | /api/dishes/:id | Yes | Delete a dish |
| POST | /api/dishes/upload-image | Yes | Upload a dish photo (multipart form) |
| POST | /api/orders | Yes | Create an order `{ items: [{dishId, quantity}] }` |
| GET | /api/orders | Yes | List your orders |
| GET | /api/orders/:id | Yes | Order detail with line items |
| PUT | /api/orders/:id/status | Yes | Update status (Pending/In Progress/Completed) |
| GET | /api/dashboard/stats | Yes | Totals, revenue, best-seller, chart data |
| POST | /api/reservations | No | Book a table (validates hours, date/time, capacity) |
| GET | /api/reservations/lookup?phone= | No | Find reservations by phone (no ID needed) |
| POST | /api/reservations/cancel | No | Client cancels their own booking (id + phone) |
| GET | /api/reservations | Yes | Staff: view all reservations |
| PUT | /api/reservations/:id/status | Yes | Staff: confirm/cancel a reservation |

## Known gaps (worth naming rather than hiding)
- No automated tests — testing has been manual, via Postman and the UI
- Table capacity (6 per slot) is hardcoded rather than configurable by staff
- Staff aren't notified of new reservations in real time — they'd need to check the Reservations page
- No refresh tokens — a 2-hour JWT expiry means staff must log in again after that
- The reservation capacity check (count existing bookings, then insert) isn't wrapped in a
  transaction with row locking, so in the rare case of two people booking the very last slot
  at the exact same instant, both could theoretically succeed. Fixing this properly would need
  a transaction with `SELECT ... FOR UPDATE`, similar to the order-creation transaction in
  `orders.js`.
