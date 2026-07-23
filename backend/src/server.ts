import express from 'express';
import cors from 'cors';
import { createHandler } from 'graphql-http/lib/use/express';
import { buildContext } from 'src/context';
import { typeDefs, resolvers } from 'src/index';
import { makeExecutableSchema } from '@graphql-tools/schema';
import { rateLimitMiddleware } from 'src/lib/rateLimit';
import { RATE_LIMIT } from 'src/lib/constants';

export function createApp() {
  const schema = makeExecutableSchema({ typeDefs, resolvers });
  const rateLimiter = rateLimitMiddleware({
    max: RATE_LIMIT.MAX,
    windowSeconds: RATE_LIMIT.WINDOW_SECONDS,
  });

  const allowedOrigins = new Set([
    'http://localhost:3000',
    'http://localhost:3001',
  ]);

  const app = express();
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.has(origin)) {
          return callback(null, true);
        }
        return callback(new Error('Origin not allowed by CORS'));
      },
    })
  );
  app.use(express.json());

  app.use('/graphql', rateLimiter, createHandler({ schema, context: buildContext as never }));

  app.get('/health', (_req, res) => res.json({ ok: true }));

  return app;
}

export function startServer(port = 4000) {
  const app = createApp();
  return new Promise<{ server: ReturnType<typeof app.listen>; port: number }>((resolve) => {
    const server = app.listen(port, () => resolve({ server, port }));
  });
}

const PORT = Number.parseInt(process.env.PORT ?? '4000', 10);
createApp().listen(PORT, () => console.log(`Server ready at http://localhost:${PORT}/graphql`));
