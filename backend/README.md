# Express and MySQL backend

The backend is an Express.js API with a MySQL database connection using
`mysql2`. It is intended to run beside the frontend on Hostinger Node.js
hosting.

## Local development

1. Create a MySQL database and import [`schema.mysql.sql`](./schema.mysql.sql).
2. Copy `.env.example` to `.env` and set the database connection, a long random
   `SESSION_SECRET`, administrator email, and bcrypt password hash.
3. From the project root, run `npm install` and then `npm run dev`.

Generate a password hash with:

```sh
npm run hash-password --workspace backend -- "your-strong-password"
```

Set the output as `ADMIN_PASSWORD_HASH`. Do not put database credentials or the
administrator password in frontend environment variables or commit `.env`.

## Hostinger deployment

Run `npm run build`, then start the project with `npm start` in Hostinger's
Node.js application manager. Express serves `frontend/dist/` and the API from
the same origin. Configure the environment variables there and use HTTPS so
the HTTP-only admin session cookie works.
