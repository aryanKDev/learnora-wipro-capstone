import { useMemo } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function ProtectedRoute({ allowedRoles, children }) {
  const { isLoading, isAuthenticated, role } = useAuth();
  const location = useLocation();

  const redirectState = useMemo(
    () => ({
      from: {
        pathname: location.pathname,
        search: location.search,
      },
    }),
    [location.pathname, location.search]
  );

  if (isLoading) {
    return (
      <div
        className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8"
        aria-label="Verifying session"
        aria-busy="true"
      >
        <div className="learnora-skeleton h-10 w-64 rounded-xl" />
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <div className="learnora-skeleton h-36 rounded-2xl" />
          <div className="learnora-skeleton h-36 rounded-2xl" />
          <div className="learnora-skeleton h-36 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    // Avoid re-triggering Navigate while AnimatePresence unmounts an exiting protected route.
    if (location.pathname === '/login') {
      return null;
    }
    return <Navigate to="/login" state={redirectState} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    const fallbackPath = role === 'ADMIN' ? '/admin' : '/dashboard';
    if (location.pathname === fallbackPath) {
      return null;
    }
    return <Navigate to={fallbackPath} replace />;
  }

  return children;
}
