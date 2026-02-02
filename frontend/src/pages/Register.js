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
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from "@mui/material";
import {
  Person,
  Email,
  Lock,
  Visibility,
  VisibilityOff,
  Movie,
  AccountCircle,
} from "@mui/icons-material";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import "./register.css";

const Register = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "user",
  });
  const [showPassword, setShowPassword] = useState({
    password: false,
    confirmPassword: false,
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Name is required";
    } else if (formData.name.length < 2) {
      newErrors.name = "Name must be at least 2 characters";
    }

    if (!formData.email) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Email is invalid";
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    } else if (!/(?=.*[A-Za-z])(?=.*\d)/.test(formData.password)) {
      newErrors.password = "Password must contain letters and numbers";
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError("");
    setSuccess(false);

    if (!validateForm()) return;

    try {
      setLoading(true);

      const { confirmPassword, ...userData } = formData;

      const response = await fetch("http://localhost:5000/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(userData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed");
      }

      if (data.token) {
        const authData = {
          token: data.token,
          user: data.user,
        };

        login(authData);
        setSuccess(true);

        setTimeout(() => {
          navigate("/");
        }, 2000);
      }

      setLoading(false);
    } catch (err) {
      setApiError(err.message || "Registration failed. Please try again.");
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });

    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: "",
      });
    }
  };

  const togglePasswordVisibility = (field) => {
    setShowPassword({
      ...showPassword,
      [field]: !showPassword[field],
    });
  };

  return (
    <div className="neu-register-container">
      {/* Floating background elements */}
      <div className="floating-circle"></div>
      <div className="floating-circle"></div>
      <div className="floating-circle"></div>
      <div className="floating-circle"></div>
      <div className="glow-orb"></div>
      <div className="glow-orb"></div>

      <div className="neu-register-card">
        {/* Logo */}
        <div className="neu-logo-container">
          <div className="neu-logo-icon">
            <Movie sx={{ fontSize: 32, color: "white" }} />
          </div>
        </div>

        {/* Title */}
        <Typography className="neu-title" variant="h4" fontWeight="bold">
          Join MovieHub
        </Typography>
        <Typography className="neu-subtitle" variant="body1">
          Create your account and explore thousands of movies
        </Typography>

        {/* Success Message */}
        {success && (
          <Alert severity="success" className="neu-alert success">
            Registration successful! Redirecting to dashboard...
          </Alert>
        )}

        {/* Error Message */}
        {apiError && (
          <Alert severity="error" className="neu-alert">
            {apiError}
          </Alert>
        )}

        {/* Registration Form */}
        <form onSubmit={handleSubmit}>
          <div className="neu-form-group">
            <TextField
              fullWidth
              label="Full Name"
              name="name"
              type="text"
              value={formData.name}
              onChange={handleChange}
              error={!!errors.name}
              helperText={errors.name}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Person className="neu-input-icon" />
                  </InputAdornment>
                ),
              }}
              placeholder="Enter your full name"
              className="neu-input-field"
            />
          </div>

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
            <FormControl fullWidth>
              <InputLabel className="neu-input-label">Account Type</InputLabel>
              <Select
                name="role"
                value={formData.role}
                onChange={handleChange}
                label="Account Type"
                className="neu-select"
                startAdornment={
                  <InputAdornment position="start">
                    <AccountCircle className="neu-input-icon" />
                  </InputAdornment>
                }
              >
                <MenuItem value="user">Regular User</MenuItem>
                <MenuItem value="admin">Administrator</MenuItem>
              </Select>
            </FormControl>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ mt: 1, display: "block" }}
            >
              {formData.role === "admin"
                ? "Admin accounts have full access to manage movies"
                : "User accounts can browse and search movies"}
            </Typography>
          </div>

          <div className="neu-form-group">
            <TextField
              fullWidth
              label="Password"
              name="password"
              type={showPassword.password ? "text" : "password"}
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
                      onClick={() => togglePasswordVisibility("password")}
                      edge="end"
                      className="neu-password-toggle"
                    >
                      {showPassword.password ? (
                        <VisibilityOff />
                      ) : (
                        <Visibility />
                      )}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
              placeholder="Create a strong password"
              className="neu-input-field"
            />
          </div>

          <div className="neu-form-group">
            <TextField
              fullWidth
              label="Confirm Password"
              name="confirmPassword"
              type={showPassword.confirmPassword ? "text" : "password"}
              value={formData.confirmPassword}
              onChange={handleChange}
              error={!!errors.confirmPassword}
              helperText={errors.confirmPassword}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Lock className="neu-input-icon" />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() =>
                        togglePasswordVisibility("confirmPassword")
                      }
                      edge="end"
                      className="neu-password-toggle"
                    >
                      {showPassword.confirmPassword ? (
                        <VisibilityOff />
                      ) : (
                        <Visibility />
                      )}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
              placeholder="Confirm your password"
              className="neu-input-field"
            />
          </div>

          {/* Password Requirements */}
          <div className="neu-password-requirements">
            <Typography variant="caption" color="text.secondary">
              Password must contain:
            </Typography>
            <ul className="neu-requirements-list">
              <li className={formData.password.length >= 6 ? "valid" : ""}>
                At least 6 characters
              </li>
              <li
                className={
                  /(?=.*[A-Za-z])/.test(formData.password) ? "valid" : ""
                }
              >
                At least one letter
              </li>
              <li className={/(?=.*\d)/.test(formData.password) ? "valid" : ""}>
                At least one number
              </li>
            </ul>
          </div>

          {/* Terms and Conditions */}
          <div className="neu-terms">
            <Typography variant="body2" color="text.secondary">
              By creating an account, you agree to our{" "}
              <Link href="#" className="neu-link">
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link href="#" className="neu-link">
                Privacy Policy
              </Link>
            </Typography>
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
              "Create Account"
            )}
          </Button>
        </form>

        {/* Already have account */}
        <div className="neu-have-account">
          <Typography variant="body2">
            Already have an account?{" "}
            <Link
              component={RouterLink}
              to="/login"
              className="neu-link"
              fontWeight="bold"
            >
              Sign In
            </Link>
          </Typography>
        </div>

        {/* Demo Notice */}
        <div className="neu-demo-notice">
          <Alert severity="info" className="neu-alert info">
            <Typography variant="body2">
              <strong>Note:</strong> Admin accounts require special permissions.
              Contact support for admin access.
            </Typography>
          </Alert>
        </div>
      </div>
    </div>
  );
};

export default Register;
