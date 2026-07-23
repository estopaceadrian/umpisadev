# Umpisadev

Dragon breeding app. Next.js frontend, Node/GraphQL backend, Postgres.

Needs Node 20+, npm, and Docker (for Postgres).

## Run

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local

docker compose up -d db

cd backend
npm install
npx prisma generate
npx prisma db push
npm run dev
```

In another terminal:

```bash
cd frontend
npm install
npm run dev
```

- App: http://localhost:3000
- API: http://localhost:4000/graphql

Sign up on `/login`.

## Or with Docker only

```bash
docker compose up --build
```

Same URLs as above.

## Tests

```bash
cd backend && npm test
cd frontend && npm test
```

## Screens

- `/login`
- `/dashboard`
- `/dragons`
- `/mating`
- `/eggs`

## If something breaks

- API unreachable → start `backend`
- DB errors → `docker compose up -d db`, then `npx prisma db push` in `backend`
- Port already in use → free 3000 / 4000 / 5432
