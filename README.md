# Northstar Store

Simple storefront app built with React, TanStack Router, TanStack Query, Hono, Node.js, TypeScript, Postgres, and Docker.

## Stack

| Layer | Tech |
| --- | --- |
| Web | React 19, Vite, TanStack Router, TanStack Query |
| API | Hono, Node.js, TypeScript, `pg` |
| Data | Postgres 16 |
| DevOps | Docker, Docker Compose |

## Features

- Product catalog backed by Postgres
- Paginated catalog and search results (50 per page)
- Featured section and category filtering
- Dedicated featured products page
- Search page and search API
- Product detail page
- Client-side cart with local persistence
- Demo checkout flow

## Local development

1. Install dependencies:

   ```bash
   npm install
   ```

2. Start Postgres:

   ```bash
   docker compose up -d postgres
   ```

3. Run the apps:

   ```bash
   npm run dev
   ```

4. Open:
   - Web: `http://localhost:5173`
   - API: `http://localhost:3001`

The API auto-creates the `products` table and seeds Faker-generated sample products on startup.

## Docker

Run the containerized dev stack with Docker Watch:

```bash
npm run docker:watch
```

Open:
- Web: `http://localhost:5173`
- API: `http://localhost:3001`

Docker Watch syncs app source changes into the running `web` and `api` containers, and rebuilds the relevant service when package manifests change.

You can also pass through raw Compose commands from npm:

```bash
npm run docker:compose -- ps
npm run docker:compose -- up -d postgres
npm run docker:down
```

## Workspace scripts

```bash
npm run dev
npm run build
npm run typecheck
npm run docker:watch
```
