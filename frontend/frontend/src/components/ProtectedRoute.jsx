import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

/** Wrap a page: redirects to /login when signed out. Use role="seeker" or "employer" to restrict further. */
export default function ProtectedRoute({ role, children }) {
  const { user, loading, isSeeker, isEmployer } = useAuth();
  const location = useLocation();
  if (loading) return <p className="muted">Loading…</p>;
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  if ((role === 'seeker' && !isSeeker) || (role === 'employer' && !isEmployer)) {
    return <p className="error">You don't have access to this page.</p>;
  }
  return children;
}
