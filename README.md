# Restaurant Order Management System

A small restaurant platform for managing menu items, taking orders, and tracking daily sales.
Built for the Pixelium Summer Internship 2026 project brief.

## Tech Stack
- **Backend:** Node.js + Express, MySQL (via `mysql2`), JWT authentication (access token only)
- **Frontend:** HTML, CSS, vanilla JavaScript, Bootstrap 5

## Project Structure
```
pixelium-restaurant/
├── backend/
│   ├── config/db.js         # MySQL connection pool
│   ├── middleware/auth.js   # JWT verification middleware
│   ├── routes/
│   │   ├── auth.js          # register/login
│   │   ├── dishes.js        # dish CRUD + search/filter
│   │   ├── orders.js        # order creation, status, history
│   │   └── dashboard.js     # stats endpoint
│   ├── schema.sql           # DB schema + sample data
│   ├── server.js
│   ├── package.json
│   └── .env.example
└── frontend/
    ├── index.html / login.html / register.html
    ├── dishes.html / orders.html / dashboard.html
    ├── css/style.css
    └── js/ (api.js, auth.js, dishes.js, orders.js, dashboard.js)
```

## Setup

### 1. Database
```bash
mysql -u root -p < backend/schema.sql
```

### 2. Backend
```bash
cd backend
npm install
cp .env.example .env
# edit .env with your MySQL password and a random JWT_SECRET
npm run dev
```
API runs at `http://localhost:5000`.

### 3. Frontend
No build step needed — it's plain HTML/CSS/JS. Just open `frontend/index.html`
in a browser, or serve it with a simple static server, e.g.:
```bash
cd frontend
npx serve .
```

## API Endpoints

| Method | Route | Auth | Description |
|---|---|---|---|
| POST | /api/auth/register | No | Create an account |
| POST | /api/auth/login | No | Get a JWT |
| GET | /api/dishes?search=&category= | Yes | List/search/filter dishes |
| GET | /api/dishes/:id | Yes | Get one dish |
| POST | /api/dishes | Yes | Create a dish |
| PUT | /api/dishes/:id | Yes | Update a dish |
| DELETE | /api/dishes/:id | Yes | Delete a dish |
| POST | /api/orders | Yes | Create an order `{ items: [{dishId, quantity}] }` |
| GET | /api/orders | Yes | List your orders |
| GET | /api/orders/:id | Yes | Order detail with line items |
| PUT | /api/orders/:id/status | Yes | Update status (Pending/In Progress/Completed) |
| GET | /api/dashboard/stats | Yes | Total orders, revenue, best-selling dish |

## Notes / Next Steps
- Passwords are hashed with `bcrypt`; tokens expire after 2 hours.
- The "single user role" requirement from the brief means every logged-in user
  can manage the whole menu/orders (no admin vs staff split).
- Still to do before final submission: push to GitHub with proper commit history,
  add basic input validation/tests, and polish the UI a bit more.
