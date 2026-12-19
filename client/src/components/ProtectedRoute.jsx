import { Navigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

// This only controls what the PAGE shows.
// The real security is on the server (requireAuth / requireAdmin).
export default function ProtectedRoute({ role, children }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="center muted">Loading...</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to="/" replace />;
  return children;
}
