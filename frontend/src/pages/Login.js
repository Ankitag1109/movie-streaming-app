import React, { useState, useContext } from "react";
import {
  Typography,
  TextField,
  Button,
  Alert,
  InputAdornment,
  IconButton,
  Link,
  CircularProgress,
} from "@mui/material";
import {
  Email,
  Lock,
  Visibility,
  VisibilityOff,
  Movie,
} from "@mui/icons-material";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import "./login.css";

const Login = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const validateForm = () => {
    const newErrors = {};

    if (!formData.email) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Email is invalid";
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError("");

    if (!validateForm()) return;

    try {
      setLoading(true);

      try {
        const response = await fetch("http://localhost:5000/api/auth/login", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: formData.email,
            password: formData.password,
          }),
        });

        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.message || "Login failed");
        }

        const data = await response.json();

        if (data.token) {
          const userData = {
            token: data.token,
            user: data.user,
          };
          login(userData);

          setTimeout(() => {
            if (data.user.role === "admin") {
              navigate("/admin/dashboard", { replace: true });
            } else {
              navigate("/dashboard", { replace: true });
            }
          }, 100);
        }
      } catch (backendError) {
        throw new Error("Invalid email or password.");
      }
    } catch (err) {
      setApiError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    if (errors[e.target.name]) {
      setErrors({
        ...errors,
        [e.target.name]: "",
      });
    }
  };

  return (
    <div className="neu-login-container">
      {/* Floating elements for background animation */}
      <div className="floating-circle"></div>
      <div className="floating-circle"></div>
      <div className="floating-circle"></div>
      <div className="floating-circle"></div>
      <div className="glow-orb"></div>
      <div className="glow-orb"></div>
      <div className="neu-login-card">
        {/* Logo */}
        <div className="neu-logo-container">
          <div className="neu-logo-icon">
            <Movie sx={{ fontSize: 32, color: "white" }} />
          </div>
        </div>

        {/* Title */}
        <Typography className="neu-title" variant="h4" fontWeight="bold">
          Welcome Back
        </Typography>
        <Typography className="neu-subtitle" variant="body1">
          Sign in to your MovieHub account
        </Typography>

        {/* Error Message */}
        {apiError && (
          <Alert severity="error" className="neu-alert">
            {apiError}
          </Alert>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit}>
          <div className="neu-form-group">
            <TextField
              fullWidth
              label="Email Address"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              error={!!errors.email}
              helperText={errors.email}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Email className="neu-input-icon" />
                  </InputAdornment>
                ),
              }}
              placeholder="Enter your email address"
              className="neu-input-field"
            />
          </div>

          <div className="neu-form-group">
            <TextField
              fullWidth
              label="Password"
              name="password"
              type={showPassword ? "text" : "password"}
              value={formData.password}
              onChange={handleChange}
              error={!!errors.password}
              helperText={errors.password}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Lock className="neu-input-icon" />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword(!showPassword)}
                      edge="end"
                      className="neu-password-toggle"
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
              placeholder="Enter your password"
              className="neu-input-field"
            />
          </div>

          <Button
            fullWidth
            type="submit"
            variant="contained"
            disabled={loading}
            className="neu-submit-button"
          >
            {loading ? (
              <CircularProgress size={24} color="inherit" />
            ) : (
              "Sign In"
            )}
          </Button>
        </form>

        {/* Links */}
        <div className="neu-links">
          <Typography variant="body2">
            Don't have an account?{" "}
            <Link
              component={RouterLink}
              to="/register"
              className="neu-link"
              fontWeight="bold"
            >
              Sign up
            </Link>
          </Typography>
        </div>
      </div>
    </div>
  );
};

export default Login;
