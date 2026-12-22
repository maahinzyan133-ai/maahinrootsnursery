# Express and MySQL backend

The backend is an Express.js API with a MySQL database connection using
`mysql2`. It is intended to run beside the frontend on Hostinger Node.js
hosting.

## Backend structure

- `server.js` starts the HTTP server, retries database/session initialization
  with bounded backoff, and handles shutdown signals.
- `app.js` composes middleware, static assets, and the feature routers.
- `config/` loads and validates environment settings and constructs the MySQL
  pool and session store.
- `controllers/` contains extracted request handlers.
- `middleware/` contains authentication, readiness, security, and error handlers.
- `routes/` maps HTTP paths to handlers. Coupons and health use dedicated
  controllers; the other feature routers retain their existing handlers.
- `utils/` contains request validation and database-row mapping helpers.
- `schema.mysql.sql` contains the database schema and seed data.

The `GET /health` endpoint reports whether the database and session store are
ready. If MySQL is temporarily unavailable, the server continues serving static
storefront files, returns `503` for API requests, logs the initialization error,
and retries with an increasing delay (up to 60 seconds).

On startup, the backend idempotently applies the curated product seed in
[`migrations/20261221_curated_products.sql`](./migrations/20261221_curated_products.sql).
Those new products start with zero stock; set real quantities in the admin
inventory before accepting orders.

## Local development

1. Create a MySQL database and import [`schema.mysql.sql`](./schema.mysql.sql).
   This single file contains the complete current database structure and seed data.
2. Copy [`backend/.env.example`](./.env.example) to `backend/.env` and set the
   database connection (`DATABASE_URL` or the individual `DB_*` settings), a
   long random `SESSION_SECRET`, administrator email, and bcrypt password hash.
3. From the project root, run `npm install` and then `npm run dev`.

The Vite development proxy targets the backend on port `3001` by default.
Set `BACKEND_PORT` to use another local port, or set `API_PROXY_TARGET` to
provide a complete proxy URL.

Run backend unit tests with `npm test --workspace backend`.

Generate a password hash with:

```sh
npm run hash-password --workspace backend -- "your-strong-password"
```

Set the output as `ADMIN_PASSWORD_HASH`. Do not put database credentials or the
administrator password in frontend environment variables or commit `.env`.

Customers place guest orders with their name, mobile number, and delivery
address. Customer accounts and payment processing are not part of this site.
Order tracking uses the order number and mobile number; payment details are not
stored.

## Hostinger deployment

Set the application root to the project root (the folder containing the root
`package.json`), use Node.js 22 and npm, and set the entry file to `server.js`.
That root entry loads `backend/server.js`.

Set the build command to `npm run build` so `frontend/dist/` exists at runtime;
leave the output directory unset. If Hostinger runs the backend workspace build,
its build script also builds the frontend. Express serves the built frontend
and API from the same origin. Configure environment variables in Hostinger
rather than including `.env` files in the deployment archive, and use HTTPS so
the HTTP-only admin session cookie works.
