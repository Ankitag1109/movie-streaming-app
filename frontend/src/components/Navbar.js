import React, { useContext } from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  Container,
  useMediaQuery,
  IconButton,
  Menu,
  MenuItem,
  Avatar,
  Tooltip,
  Badge,
  Divider,
} from "@mui/material";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import {
  Movie as MovieIcon,
  Login,
  PersonAdd,
  AdminPanelSettings as AdminIcon,
  Dashboard as DashboardIcon,
  ExitToApp as LogoutIcon,
  Settings as SettingsIcon,
  Notifications as NotificationsIcon,
  Menu as MenuIcon,
  Brightness4 as DarkModeIcon,
  Brightness7 as LightModeIcon,
} from "@mui/icons-material";
import { AuthContext } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import "./navbar.css";

const Navbar = () => {
  const isMobile = useMediaQuery((theme) => theme.breakpoints.down("sm"));
  const { user, logout } = useContext(AuthContext);
  const { mode, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [anchorEl, setAnchorEl] = React.useState(null);
  const [mobileMenuAnchor, setMobileMenuAnchor] = React.useState(null);

  const handleUserMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleUserMenuClose = () => {
    setAnchorEl(null);
  };

  const handleMobileMenuOpen = (event) => {
    setMobileMenuAnchor(event.currentTarget);
  };

  const handleMobileMenuClose = () => {
    setMobileMenuAnchor(null);
  };

  const handleLogout = () => {
    logout();
    handleUserMenuClose();
    handleMobileMenuClose();
    navigate("/");
  };

  const handleNavigate = (path) => {
    navigate(path);
    handleUserMenuClose();
    handleMobileMenuClose();
  };

  const userMenuItems = [
    {
      label: "Dashboard",
      icon: <DashboardIcon fontSize="small" />,
      path: "/dashboard",
      show: !!user,
    },
    {
      label: "Admin Dashboard",
      icon: <AdminIcon fontSize="small" />,
      path: "/admin/dashboard",
      show: user && user.role === "admin",
    },
    {
      label: "Settings",
      icon: <SettingsIcon fontSize="small" />,
      path: "/settings",
      show: !!user,
    },
    {
      label: "Logout",
      icon: <LogoutIcon fontSize="small" />,
      action: handleLogout,
      show: !!user,
    },
  ];

  const mobileMenuItems = [
    {
      label: "Home",
      path: "/",
      show: true,
    },
    {
      label: "Movies",
      path: "/movies",
      show: true,
    },
    {
      label: "Dashboard",
      path: "/dashboard",
      show: !!user,
    },
    {
      label: "Admin",
      path: "/admin/dashboard",
      show: user && user.role === "admin",
    },
    {
      label: "Settings",
      path: "/settings",
      show: !!user,
    },
    {
      label: mode === "light" ? "Dark Mode" : "Light Mode",
      icon: mode === "light" ? <DarkModeIcon /> : <LightModeIcon />,
      action: toggleTheme,
      show: true,
    },
    {
      label: "Login",
      path: "/login",
      show: !user,
    },
    {
      label: "Register",
      path: "/register",
      show: !user,
    },
    {
      label: "Logout",
      action: handleLogout,
      show: !!user,
    },
  ];

  return (
    <AppBar
      position="static"
      sx={{
        backgroundColor: "transparent",
        backgroundImage: "none",
        boxShadow: "none",
      }}
    >
      <Container maxWidth="xl" className="neu-nav-container">
        <Toolbar className="neu-toolbar">
          {/* Logo Section */}
          <Box className="neu-logo-section">
            <Box className="neu-logo-icon">
              <MovieIcon className="neu-logo-svg" />
            </Box>
            <Typography
              component={RouterLink}
              to="/"
              className="neu-logo-text"
              sx={{
                "&:hover": {
                  textDecoration: "none",
                },
              }}
            >
              MovieHub
              <Typography component="span" className="neu-logo-subtitle">
                IMDb Top 250
              </Typography>
            </Typography>
          </Box>

          <Box sx={{ flexGrow: 1 }} />

          {/* Desktop Navigation */}
          {!isMobile && (
            <Box
              className="neu-nav-links"
              sx={{ display: "flex", alignItems: "center", gap: 1 }}
            >
              {/* Theme Toggle Button - Add this */}
              <Tooltip
                title={
                  mode === "light"
                    ? "Switch to Dark Mode"
                    : "Switch to Light Mode"
                }
              >
                <IconButton
                  onClick={toggleTheme}
                  sx={{
                    color: "inherit",
                    mr: 1,
                    "&:hover": {
                      backgroundColor:
                        mode === "light"
                          ? "rgba(0, 0, 0, 0.04)"
                          : "rgba(255, 255, 255, 0.08)",
                    },
                  }}
                >
                  {mode === "light" ? (
                    <DarkModeIcon />
                  ) : (
                    <LightModeIcon sx={{ color: "#ffeb3b" }} />
                  )}
                </IconButton>
              </Tooltip>

              {/* Admin link for admin users */}
              {user && user.role === "admin" && (
                <Button
                  component={RouterLink}
                  to="/admin/dashboard"
                  startIcon={<AdminIcon />}
                  className="neu-admin-button"
                  sx={{
                    color: "primary.main",
                    fontWeight: 600,
                    mr: 1,
                    "&:hover": {
                      backgroundColor: "rgba(102, 126, 234, 0.1)",
                    },
                  }}
                >
                  Admin
                </Button>
              )}

              {/* User is logged in */}
              {user ? (
                <Box
                  className="neu-user-section"
                  sx={{ display: "flex", alignItems: "center", gap: 1 }}
                >
                  {/* Notifications */}
                  <Tooltip title="Notifications">
                    <IconButton color="inherit" sx={{ mr: 1 }}>
                      <Badge badgeContent={3} color="error">
                        <NotificationsIcon />
                      </Badge>
                    </IconButton>
                  </Tooltip>

                  {/* User Avatar with Menu */}
                  <Box sx={{ display: "flex", alignItems: "center" }}>
                    <Tooltip title="Account settings">
                      <IconButton
                        onClick={handleUserMenuOpen}
                        size="small"
                        sx={{ ml: 1 }}
                      >
                        <Avatar
                          sx={{
                            width: 40,
                            height: 40,
                            background:
                              "linear-gradient(45deg, #667eea, #764ba2)",
                            fontWeight: 600,
                          }}
                        >
                          {user.name?.charAt(0) || user.email?.charAt(0) || "U"}
                        </Avatar>
                      </IconButton>
                    </Tooltip>
                    <Box sx={{ ml: 1, display: { xs: "none", md: "block" } }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                        {user.name || "User"}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {user.role === "admin" ? "Administrator" : "Member"}
                      </Typography>
                    </Box>
                  </Box>
                </Box>
              ) : (
                /* User is not logged in - Show Auth Buttons */
                <Box
                  className="neu-auth-buttons"
                  sx={{ display: "flex", alignItems: "center", gap: 1 }}
                >
                  <Button
                    component={RouterLink}
                    to="/login"
                    variant="outlined"
                    startIcon={<Login />}
                    className="neu-login-button"
                    sx={{
                      borderWidth: "2px",
                      borderColor: "primary.main",
                      color: "primary.main",
                      mr: 1,
                      "&:hover": {
                        borderWidth: "2px",
                        backgroundColor: "rgba(102, 126, 234, 0.1)",
                      },
                    }}
                  >
                    Sign In
                  </Button>
                  <Button
                    component={RouterLink}
                    to="/register"
                    variant="contained"
                    startIcon={<PersonAdd />}
                    className="neu-register-button"
                    sx={{
                      background: "linear-gradient(135deg, #667eea, #764ba2)",
                      "&:hover": {
                        background: "linear-gradient(135deg, #5a6fd8, #6a4190)",
                        transform: "translateY(-2px)",
                        boxShadow: "0 8px 20px rgba(102, 126, 234, 0.3)",
                      },
                    }}
                  >
                    Create Account
                  </Button>
                </Box>
              )}
            </Box>
          )}

          {/* Mobile Menu Button */}
          {isMobile && (
            <Box sx={{ display: "flex", alignItems: "center" }}>
              {/* Theme Toggle for Mobile (visible even when menu is closed) */}
              <Tooltip
                title={
                  mode === "light"
                    ? "Switch to Dark Mode"
                    : "Switch to Light Mode"
                }
              >
                <IconButton
                  onClick={toggleTheme}
                  sx={{
                    color: "inherit",
                    mr: 1,
                  }}
                >
                  {mode === "light" ? (
                    <DarkModeIcon />
                  ) : (
                    <LightModeIcon sx={{ color: "#ffeb3b" }} />
                  )}
                </IconButton>
              </Tooltip>

              <IconButton
                color="inherit"
                onClick={handleMobileMenuOpen}
                sx={{ ml: 1 }}
              >
                <MenuIcon />
              </IconButton>
            </Box>
          )}

          {/* User Menu (Desktop) */}
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleUserMenuClose}
            PaperProps={{
              sx: {
                mt: 1.5,
                minWidth: 200,
                borderRadius: 2,
                boxShadow: "0 8px 32px rgba(0, 0, 0, 0.1)",
              },
            }}
          >
            <Box sx={{ px: 2, py: 1 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                {user?.name || "User"}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {user?.email || ""}
              </Typography>
            </Box>
            <Divider />
            {/* Add Theme Toggle to User Menu */}
            <MenuItem onClick={toggleTheme} sx={{ py: 1.5 }}>
              <Box sx={{ mr: 2, display: "flex", alignItems: "center" }}>
                {mode === "light" ? <DarkModeIcon /> : <LightModeIcon />}
              </Box>
              {mode === "light" ? "Dark Mode" : "Light Mode"}
            </MenuItem>
            {userMenuItems
              .filter((item) => item.show)
              .map((item, index) => (
                <MenuItem
                  key={index}
                  onClick={() =>
                    item.action
                      ? item.action()
                      : item.path && handleNavigate(item.path)
                  }
                  sx={{ py: 1.5 }}
                >
                  <Box sx={{ mr: 2, display: "flex", alignItems: "center" }}>
                    {item.icon}
                  </Box>
                  {item.label}
                </MenuItem>
              ))}
          </Menu>

          {/* Mobile Menu */}
          <Menu
            anchorEl={mobileMenuAnchor}
            open={Boolean(mobileMenuAnchor)}
            onClose={handleMobileMenuClose}
            PaperProps={{
              sx: {
                mt: 1.5,
                minWidth: 200,
                borderRadius: 2,
                boxShadow: "0 8px 32px rgba(0, 0, 0, 0.1)",
              },
            }}
          >
            {mobileMenuItems
              .filter((item) => item.show)
              .map((item, index) => (
                <MenuItem
                  key={index}
                  onClick={() =>
                    item.action
                      ? item.action()
                      : item.path && handleNavigate(item.path)
                  }
                  sx={{ py: 1.5 }}
                >
                  {item.icon && (
                    <Box sx={{ mr: 2, display: "flex", alignItems: "center" }}>
                      {item.icon}
                    </Box>
                  )}
                  {item.label}
                </MenuItem>
              ))}
          </Menu>
        </Toolbar>
      </Container>
    </AppBar>
  );
};

export default Navbar;
