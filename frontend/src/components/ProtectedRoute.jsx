import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { checkAuth } from "../api/authFront";
import Loading from "./loading";

const ProtectedRoute = ({ children }) => {
  const [loading, setLoading] = useState(true);
  const [isAuth, setIsAuth] = useState(false);

  useEffect(() => {
    const verify = async () => {
      try {
        await checkAuth();
        setIsAuth(true);
      } catch (err) {
        setIsAuth(false);
      } finally {
        setLoading(false);
      }
    };
    verify();
  }, []);

  if (loading) return <Loading />;

  return isAuth ? children : <Navigate to="/login" replace />;
};

export default ProtectedRoute;
