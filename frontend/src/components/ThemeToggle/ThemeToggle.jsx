import React from "react";
import { IconButton, Tooltip } from "@mui/material";
import {
  DarkMode as DarkModeIcon,
  LightMode as LightModeIcon,
} from "@mui/icons-material";
import { useThemeMode } from "../../context/ThemeContext";

const ThemeToggle = () => {
  const { mode, toggleTheme, isDark } = useThemeMode();

  return (
    <Tooltip title={`Switch to ${isDark ? "light" : "dark"} mode`}>
      <IconButton
        onClick={toggleTheme}
        sx={{
          color: "text.primary",
          backgroundColor: isDark
            ? "rgba(255, 255, 255, 0.1)"
            : "rgba(102, 126, 234, 0.1)",
          "&:hover": {
            backgroundColor: isDark
              ? "rgba(255, 255, 255, 0.15)"
              : "rgba(102, 126, 234, 0.15)",
            transform: "scale(1.1)",
          },
          transition: "all 0.2s ease",
          mr: 1,
        }}
      >
        {isDark ? <LightModeIcon /> : <DarkModeIcon />}
      </IconButton>
    </Tooltip>
  );
};

export default ThemeToggle;
