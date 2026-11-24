import { Routes, Route, Navigate, useLocation } from "react-router-dom";

import Navbar from "./components/Navbar";
import { CartProvider } from "./context/CartContext";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import FoodDetails from "./pages/FoodDetails";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Foods from "./pages/Foods";
import MyOrders from "./pages/MyOrders";
import Profile from "./pages/Profile";
import Footer from "./components/Footer";
import ScrollToTop from "./components/ScrollToTop";
import AdminOrders from "./pages/AdminOrders";
import AdminRoute from "./components/AdminRoute";
import AdminDashboard from "./pages/AdminDashboard";


import "./App.css";

function RequireAuth({ children }) {
  const { isLoggedIn } = useAuth();

  return isLoggedIn
    ? children
    : <Navigate to="/login" replace />;
}

function GuestOnly({ children }) {
  const { isLoggedIn } = useAuth();

  return isLoggedIn
    ? <Navigate to="/" replace />
    : children;
}

function AppContent() {
  const location = useLocation();

  const hideNavbar = ["/login", "/register"].includes(
    location.pathname
  );

  return (
    <>
      {!hideNavbar && <Navbar />}

      <Routes>
        <Route
          path="/"
          element={
            <RequireAuth>
              <Home />
            </RequireAuth>
          }
        />

        <Route
          path="/login"
          element={
            <GuestOnly>
              <Login />
            </GuestOnly>
          }
        />

        <Route
          path="/register"
          element={
            <GuestOnly>
              <Register />
            </GuestOnly>
          }
        />

        <Route
          path="/foods"
          element={
            <RequireAuth>
              <Foods />
            </RequireAuth>
          }
        />

        <Route
          path="/cart"
          element={
            <RequireAuth>
              <Cart />
            </RequireAuth>
          }
        />

        <Route
          path="/checkout"
          element={
            <RequireAuth>
              <Checkout />
            </RequireAuth>
          }
        />

        <Route
          path="/my-orders"
          element={
            <RequireAuth>
              <MyOrders />
            </RequireAuth>
          }
        />

        <Route
          path="/profile"
          element={
            <RequireAuth>
              <Profile />
            </RequireAuth>
          }
        />

        <Route
          path="/admin/orders"
          element={
            <AdminRoute>
              <AdminOrders />
            </AdminRoute>
          }
        />

        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          }
        />

        <Route
          path="/foods/:id"
          element={
            <RequireAuth>
              <FoodDetails />
            </RequireAuth>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {!hideNavbar && <Footer />}
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <AppContent />
        <ScrollToTop />
      </CartProvider>
    </AuthProvider>
  );
}

export default App;