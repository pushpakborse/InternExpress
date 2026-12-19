import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from '../context/authContext.js';

/** Pages for logged-in users. Others are sent to login and brought back afterwards. */
export function ProtectedRoutes() {
  const { user } = useAuth();
  const location = useLocation();

  return user ? <Outlet /> : <Navigate to="/login" replace state={{ from: location.pathname }} />;
}

/** Login and register, which make no sense once logged in. */
export function GuestRoutes() {
  const { user } = useAuth();
  const location = useLocation();

  return user ? <Navigate to={location.state?.from ?? '/applications'} replace /> : <Outlet />;
}
