import 'dotenv/config';

const REQUIRED = ['MONGODB_URI', 'JWT_SECRET'];
const MIN_SECRET_LENGTH = 32;

const missing = REQUIRED.filter((name) => !process.env[name]);
if (missing.length > 0) {
  throw new Error(
    `Missing environment variables: ${missing.join(', ')}. Copy .env.example to .env and fill them in.`,
  );
}
if (process.env.JWT_SECRET.length < MIN_SECRET_LENGTH) {
  throw new Error(`JWT_SECRET must be at least ${MIN_SECRET_LENGTH} characters long.`);
}

export const env = {
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGODB_URI,
  jwtSecret: process.env.JWT_SECRET,
  trustedProxies: Number(process.env.TRUSTED_PROXIES) || 0,
  isProduction: process.env.NODE_ENV === 'production',
};
