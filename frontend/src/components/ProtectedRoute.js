import React, { useContext } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { CircularProgress, Box, Typography } from "@mui/material";

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user, loading, isAdmin } = useContext(AuthContext);
  const location = useLocation();

  console.log("ProtectedRoute check:", {
    user,
    loading,
    isAdmin: isAdmin(),
    adminOnly,
    path: location.pathname,
  });

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          color: "white",
        }}
      >
        <CircularProgress
          size={60}
          thickness={4}
          sx={{
            color: "white",
            mb: 2,
          }}
        />
        <Typography variant="h6" sx={{ fontWeight: 500 }}>
          Loading...
        </Typography>
      </Box>
    );
  }

  if (!user) {
    console.log("No user, redirecting to login");
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (adminOnly && !isAdmin()) {
    console.log("User is not admin, redirecting to dashboard");
    return (
      <Navigate
        to="/dashboard"
        state={{
          from: location,
          message: "Access denied. Admin privileges required.",
        }}
        replace
      />
    );
  }

  console.log("Access granted for user:", user);
  return children;
};

export default ProtectedRoute;
