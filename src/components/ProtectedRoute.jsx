import { Navigate } from "react-router-dom";

function ProtectedRoute({ children }) {
  // The actual authentication check happens in the Dashboard component
  // via API call with cookie verification
  // This component just wraps the protected components
  return children;
}

export default ProtectedRoute;
