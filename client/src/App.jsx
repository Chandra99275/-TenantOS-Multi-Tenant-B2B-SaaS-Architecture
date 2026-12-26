
import React from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

// Public pages
import LandingPage from "./pages/LandingPage";
import Login from "./pages/Login";
import Register from "./pages/Register";
import IndividualRegister from "./pages/IndividualRegister";

// Dashboard pages
import OrganizationDashboard from "./pages/OrganizationDashboard";
import EmployeeDashboard from "./pages/EmployeeDashboard";

// ---------------------------------------------
// AUTHENTICATION HELPERS
// ---------------------------------------------

const getStoredToken = () => {
  return (
    localStorage.getItem("token") ||
    localStorage.getItem("accessToken") ||
    localStorage.getItem("authToken")
  );
};

const normalizeRole = (role) => {
  if (!role) return "";

  if (typeof role === "object") {
    role =
      role.name ||
      role.role ||
      role.slug ||
      role.roleName ||
      role.role_name;
  }

  return String(role)
    .toLowerCase()
    .trim()
    .replace(/[\s-]+/g, "_");
};

const getUserRoles = (user) => {
  if (!user) return [];

  const roles = [
    user.role,
    user.roleName,
    user.role_name,
    user.userRole,
    user.user_role,
  ];

  if (Array.isArray(user.roles)) {
    roles.push(...user.roles);
  } else if (user.roles) {
    roles.push(user.roles);
  }

  return [...new Set(roles.map(normalizeRole).filter(Boolean))];
};

// ---------------------------------------------
// PROTECTED ROUTE
// ---------------------------------------------

function ProtectedRoute({ children, allowedRoles = [] }) {
  const token = getStoredToken();

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  let user = null;

  try {
    user = JSON.parse(localStorage.getItem("user") || "null");
  } catch (error) {
    console.error("Unable to read logged-in user:", error);
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const userRoles = getUserRoles(user);

  if (allowedRoles.length > 0) {
    const normalizedAllowedRoles = allowedRoles.map(normalizeRole);

    const hasAccess = normalizedAllowedRoles.some((role) =>
      userRoles.includes(role)
    );

    if (!hasAccess) {
      return <Navigate to="/login" replace />;
    }
  }

  return children;
}

// ---------------------------------------------
// APPLICATION ROUTES
// ---------------------------------------------

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* LANDING PAGE */}
        <Route
          path="/"
          element={<LandingPage />}
        />

        {/* LOGIN PAGE */}
        <Route
          path="/login"
          element={<Login />}
        />

        {/* ORGANIZATION REGISTRATION */}
        <Route
          path="/register"
          element={<Register />}
        />

        {/* ORGANIZATION REGISTRATION ALIAS */}
        <Route
          path="/register-organization"
          element={<Register />}
        />

        {/* INDIVIDUAL / NORMAL USER REGISTRATION */}
        <Route
          path="/register-individual"
          element={<IndividualRegister />}
        />

        {/* OPTIONAL INDIVIDUAL REGISTRATION ALIAS */}
        <Route
          path="/register-personal"
          element={<IndividualRegister />}
        />

        {/* ORGANIZATION OWNER DASHBOARD */}
        <Route
          path="/organization/dashboard"
          element={
            <ProtectedRoute
              allowedRoles={[
                "organization_admin",
                "org_admin",
                "organization_owner",
                "owner",
                "admin",
              ]}
            >
              <OrganizationDashboard />
            </ProtectedRoute>
          }
        />

        {/* EMPLOYEE DASHBOARD */}
        <Route
          path="/employee/dashboard"
          element={
            <ProtectedRoute
              allowedRoles={[
                "employee",
                "requester",
              ]}
            >
              <EmployeeDashboard />
            </ProtectedRoute>
          }
        />

        {/* FALLBACK ROUTE */}
        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
