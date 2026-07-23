# Backend

Node + GraphQL + Prisma + Postgres.

See root README for full setup.

```bash
cp .env.example .env
npm install
npx prisma generate
npx prisma db push
npm run dev
```

http://localhost:4000/graphql

```bash
npm test
```
