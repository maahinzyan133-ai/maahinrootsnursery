# Maahin Roots Nursery

The project is organized as separate frontend and backend workspaces:

- `frontend/` — React, TypeScript, and Vite application.
- `backend/` — Express.js API, MySQL schema, and server-side session authentication.

The storefront supports guest checkout and order tracking without customer
accounts or payment processing. The admin dashboard uses server-side
authentication. MySQL credentials and the admin password hash stay on the
backend.

## Development

Run these commands from the project root:

```sh
npm install
npm run dev
```

Other available commands are `npm run build`, `npm run lint`, and
`npm run typecheck`.

For MySQL setup, Hostinger deployment, and backend environment variables, see
[backend/README.md](./backend/README.md).
