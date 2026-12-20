import { useEffect, useMemo, useState } from 'react';
import LoadError from '../components/LoadError.jsx';
import Loading from '../components/Loading.jsx';
import { useLoad } from '../hooks/useLoad.js';
import { setUnauthorizedHandler } from '../services/api.js';
import * as authService from '../services/auth.service.js';
import { AuthContext } from './authContext.js';

async function loadSession() {
  return { user: await authService.fetchCurrentUser() };
}

/** Finds out who is logged in before showing any page. */
export default function AuthProvider({ children }) {
  const { data: session, error, reload } = useLoad(loadSession);

  if (error) {
    return <LoadError message={error.message} onRetry={reload} />;
  }
  if (!session) {
    return (
      <main className="page">
        <Loading />
      </main>
    );
  }
  return <Session initialUser={session.user}>{children}</Session>;
}

function Session({ initialUser, children }) {
  const [user, setUser] = useState(initialUser);

  useEffect(() => {
    setUnauthorizedHandler(() => setUser(null));
    return () => setUnauthorizedHandler(() => {});
  }, []);

  const value = useMemo(
    () => ({
      user,
      register: async (details) => setUser(await authService.register(details)),
      login: async (credentials) => setUser(await authService.login(credentials)),
      logout: async () => {
        await authService.logout();
        setUser(null);
      },
    }),
    [user],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}
