import { Navigate, Outlet, useLocation } from 'react-router-dom';
import useAuth from '../contexts/useAuth.js';

function GuestRoute() {
  const { user } = useAuth();
  const location = useLocation();
  const destination = user?.role === 'admin'
    ? '/admin'
    : location.state?.from?.pathname ?? '/';
  return user ? <Navigate to={destination} replace /> : <Outlet />;
}

export default GuestRoute;
