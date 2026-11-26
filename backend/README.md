# Express and MySQL backend

The backend is an Express.js API with a MySQL database connection using
`mysql2`. It is intended to run beside the frontend on Hostinger Node.js
hosting.

## Backend structure

- `server.js` configures the app, database pool, sessions, shared validation,
  and error handling.
- `routes/` contains separate Express routers for authentication, catalog,
  reviews, coupons, delivery, content, administration, and orders.
- `schema.mysql.sql` contains the database schema and seed data.

## Local development

1. Create a MySQL database and import [`schema.mysql.sql`](./schema.mysql.sql).
   This single file contains the complete current database structure and seed data.
2. Copy `.env.example` to `.env` and set the database connection, a long random
   `SESSION_SECRET`, administrator email, and bcrypt password hash.
3. From the project root, run `npm install` and then `npm run dev`.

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
