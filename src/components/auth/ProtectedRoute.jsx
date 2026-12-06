import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { currentUser, loading } = useAuth();

  // While Firebase restores the session, show a branded spinner
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-offwhite">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-sage-300 border-t-gold-500" />
      </div>
    );
  }

  // Not signed in? Bounce to login.
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  return children;
}