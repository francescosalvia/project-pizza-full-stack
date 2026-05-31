import { Navigate, Outlet, useLocation } from "react-router-dom";
import { isAuthenticated } from "../shared/utils/authStorage";

export default function ProtectedRoute() {
  const location = useLocation();

  if (!isAuthenticated()) {
    return <Navigate to="/staff/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}