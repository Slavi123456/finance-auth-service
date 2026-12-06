# finance-auth-service

Authentication service for the Finance PWA. Handles registration, login, JWT access tokens, rotating refresh tokens, and the user profile.

## Stack

Node.js 20, Express 5, TypeScript, PostgreSQL 16, Drizzle ORM, Zod, JWT, bcrypt, Vitest, Supertest.

## Prerequisites

- Node.js 20 (see `.nvmrc`)
- Docker Desktop
- The `finance-local` repository cloned next to this one

## Local setup

### 1. Start the database

From the `finance-local` repository:

```bash
docker compose up -d postgres-auth
```

This starts PostgreSQL on port `5433` with user `auth`, password `auth`, and database `auth`.

### 2. Create the test database

```bash
docker compose exec postgres-auth psql -U auth -d auth -c "CREATE DATABASE auth_test;"
```

### 3. Configure environment variables

```bash
cp .env.example .env
```

Replace `JWT_ACCESS_SECRET` with a random string of at least 32 characters. You can generate one with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

### 4. Install and migrate

```bash
npm install
npm run db:migrate
```

## Running

| Command               | Description                                     |
| --------------------- | ----------------------------------------------- |
| `npm run dev`         | Start with auto-reload on http://localhost:3000 |
| `npm run build`       | Compile TypeScript to `dist/`                   |
| `npm start`           | Run the compiled build                          |
| `npm run typecheck`   | Type-check without emitting files               |
| `npm run lint`        | Run ESLint                                      |
| `npm test`            | Run unit and integration tests                  |
| `npm run db:generate` | Generate a migration after changing `schema.ts` |
| `npm run db:migrate`  | Apply pending migrations                        |

## Running tests

Integration tests use the `auth_test` database. Migrate it once before the first run:

```bash
DATABASE_URL=postgres://auth:auth@localhost:5433/auth_test npm run db:migrate
npm test
```

## API

Interactive documentation is available at http://localhost:3000/docs when `NODE_ENV` is not `production`. The raw OpenAPI spec is at `/docs.json`.

| Method | Path             | Auth   | Description                          |
| ------ | ---------------- | ------ | ------------------------------------ |
| POST   | `/auth/register` | No     | Create an account and receive tokens |
| POST   | `/auth/login`    | No     | Log in and receive tokens            |
| POST   | `/auth/refresh`  | No     | Rotate the refresh token             |
| POST   | `/auth/logout`   | No     | Revoke a refresh token               |
| GET    | `/auth/me`       | Bearer | Get the current user's profile       |
| GET    | `/health`        | No     | Health check                         |

## Project structure

```
src/
├── config/        # validated environment variables
├── controllers/   # translate HTTP requests into service calls
├── db/            # database client and Drizzle schema
├── docs/          # OpenAPI registry and Swagger UI
├── middleware/    # validation, authentication, error handling
├── repositories/  # the only code that queries the database
├── routes/        # URL paths and middleware order
├── schemas/       # Zod schemas for request bodies
├── services/      # business rules
└── utils/         # shared helpers such as AppError
```

## Design notes

- Refresh tokens are rotated on every use. Reusing a revoked token revokes all sessions for that user.
- Only SHA-256 hashes of refresh tokens are stored.
- Login returns the same error for an unknown email and a wrong password.
