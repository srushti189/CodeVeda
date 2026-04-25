import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AdminDashboard from "./pages/AdminDashboard";
import ManufacturerDashboard from "./pages/ManufacturerDashboard";
import FarmerDashboard from "./pages/FarmerDashboard";
import ConsumerDashboard from "./pages/ConsumerDashboard";
import ProductPage from "./pages/ProductPage";
import JourneyPage from "./pages/JourneyPage";
import IngredientsPage from "./pages/IngredientsPage";
import IngredientDetailPage from "./pages/IngredientDetailPage";

function ProtectedRoute({ children, requiredRole }) {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  if (!token) return <Navigate to="/" replace />;
  if (requiredRole && user.role !== requiredRole) {
    // Redirect to correct dashboard
    if (user.role === "admin") return <Navigate to="/admin" replace />;
    if (user.role === "manufacturer") return <Navigate to="/manufacturer" replace />;
    if (user.role === "farmer") return <Navigate to="/farmer" replace />;
    if (user.role === "consumer") return <Navigate to="/consumer" replace />;
    return <Navigate to="/" replace />;
  }
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/product/:productId" element={<ProductPage />} />
        <Route path="/journey/:productId" element={<JourneyPage />} />
        <Route path="/ingredients/:productId" element={<IngredientsPage />} />
        <Route path="/ingredients/:productId/:ingredientIndex" element={<IngredientDetailPage />} />

        {/* Admin */}
        <Route path="/admin" element={
          <ProtectedRoute requiredRole="admin">
            <AdminDashboard />
          </ProtectedRoute>
        } />

        {/* Manufacturer */}
        <Route path="/manufacturer" element={
          <ProtectedRoute requiredRole="manufacturer">
            <ManufacturerDashboard />
          </ProtectedRoute>
        } />

        {/* Farmer */}
        <Route path="/farmer" element={
          <ProtectedRoute requiredRole="farmer">
            <FarmerDashboard />
          </ProtectedRoute>
        } />

        {/* Consumer */}
        <Route path="/consumer" element={
          <ProtectedRoute requiredRole="consumer">
            <ConsumerDashboard />
          </ProtectedRoute>
        } />
      </Routes>
    </BrowserRouter>
  );
}