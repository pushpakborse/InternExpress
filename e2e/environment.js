export const E2E_PORT = 5055;

// A database used only by these tests. It is deleted when they finish.
const uri = new URL(process.env.TEST_MONGODB_URI ?? 'mongodb://127.0.0.1:27017');
uri.pathname = '/internship_tracker_e2e';

export const serverEnv = {
  NODE_ENV: 'production',
  PORT: String(E2E_PORT),
  MONGODB_URI: uri.href,
  JWT_SECRET: 'only-used-by-the-browser-tests-00000000',
};
