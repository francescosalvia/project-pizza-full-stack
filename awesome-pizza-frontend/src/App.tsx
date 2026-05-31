import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import HomePage from "./pages/HomePage";
import CustomerOrderPage from "./pages/CustomerOrderPage";
import TrackOrderPage from "./pages/TrackOrderPage";
import StaffLoginPage from "./pages/StaffLoginPage";
import KitchenPage from "./pages/KitchenPage";
import ProtectedRoute from "./components/ProtectedRoute";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/order" element={<CustomerOrderPage />} />
        <Route path="/track" element={<TrackOrderPage />} />
        <Route path="/staff/login" element={<StaffLoginPage />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/kitchen" element={<KitchenPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}