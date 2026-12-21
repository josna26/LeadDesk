import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import api from "../api/axios";

function ProtectedRoute({ children }) {
  const [authenticated, setAuthenticated] = useState(null);

  useEffect(() => {
    const verifySession = async () => {
      try {
        const response = await api.get("/auth/me");
        setAuthenticated(response.data.authenticated === true);
      } catch {
        setAuthenticated(false);
      }
    };

    verifySession();
  }, []);

  if (authenticated === null) {
    return (
      <div className="auth-loading">
        <div className="auth-spinner" />
        <p>Verifying your session...</p>
      </div>
    );
  }

  return authenticated ? children : <Navigate to="/admin/login" replace />;
}

export default ProtectedRoute;