import { fileURLToPath } from 'node:url';
import cookieParser from 'cookie-parser';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import applicationRoutes from './routes/application.routes.js';
import authRoutes from './routes/auth.routes.js';
import healthRoutes from './routes/health.routes.js';

const CLIENT_BUILD = fileURLToPath(new URL('../../client/dist', import.meta.url));

const app = express();

// Behind a hosting provider's proxy, this makes the rate limit see the real visitor.
app.set('trust proxy', env.trustedProxies);

// Without this exception, the site would not load over plain http, as in a local test.
app.use(helmet({ contentSecurityPolicy: { directives: { upgradeInsecureRequests: null } } }));
app.use(express.json());
app.use(cookieParser());

app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api', notFound);

// During development, Vite serves the frontend instead.
if (env.isProduction) {
  app.use(express.static(CLIENT_BUILD));
  // React Router decides what to show for every other address.
  app.get('/{*path}', (req, res) => res.sendFile('index.html', { root: CLIENT_BUILD }));
}

app.use(notFound);
app.use(errorHandler);

export default app;
