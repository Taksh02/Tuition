import { Routes, Route, Navigate } from "react-router-dom";

// Pages
import Dashboard from "./pages/Dashboard";
import Students from "./pages/Students";
import Fees from "./pages/Fees";
import Batches from "./pages/Batches";
import Notice from "./pages/Notice";
import BatchStudents from "./pages/BatchStudents";
import Login from "./pages/Login";

// Layout
import AdminLayout from "./layouts/AdminLayout";

function ProtectedRoute({ children }) {
  const isLoggedIn = localStorage.getItem("loggedIn");

  return isLoggedIn === "true"
    ? children
    : <Navigate to="/login" replace />;
}

function AdminRoute({ children }) {
  const role = localStorage.getItem("role");

  return role === "admin"
    ? children
    : <Navigate to="/login" replace />;
}

function App() {
  return (
    <Routes>

      {/* Login */}
      <Route
        path="/login"
        element={<Login />}
      />

      {/* Admin Layout */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AdminRoute>
              <AdminLayout />
            </AdminRoute>
          </ProtectedRoute>
        }
      >
        <Route
          index
          element={<Dashboard />}
        />

        <Route
          path="students"
          element={<Students />}
        />

        <Route
          path="fees"
          element={<Fees />}
        />

        <Route
          path="batches"
          element={<Batches />}
        />

        <Route
          path="notice"
          element={<Notice />}
        />

        {/* Batch Students Page */}
        <Route
          path="batch/:batchName"
          element={<BatchStudents />}
        />
      </Route>

      {/* Default */}
      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />

    </Routes>
  );
}

export default App;