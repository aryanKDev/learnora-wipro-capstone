import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function ProtectedRoute({ allowedRoles, children }) {
  const { isLoading, isAuthenticated, role } = useAuth();
  const location = useLocation();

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
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to={role === 'ADMIN' ? '/admin' : '/dashboard'} replace />;
  }

  return children;
}
