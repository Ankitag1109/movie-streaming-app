import React, {
  createContext,
  useState,
  useContext,
  useEffect,
  useMemo,
} from "react";
import {
  createTheme,
  ThemeProvider as MuiThemeProvider,
} from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";

const ThemeContext = createContext();

export const useTheme = () => useContext(ThemeContext);

export const ThemeProvider = ({ children }) => {
  const [mode, setMode] = useState(() => {
    const savedTheme = localStorage.getItem("theme");
    const userSettings = localStorage.getItem("userSettings");

    if (userSettings) {
      try {
        const parsed = JSON.parse(userSettings);
        if (parsed.display?.theme) {
          return parsed.display.theme;
        }
      } catch (error) {
        console.error("Error parsing user settings:", error);
      }
    }

    if (savedTheme) return savedTheme;

    const prefersDark = window.matchMedia(
      "(prefers-color-scheme: dark)",
    ).matches;
    return prefersDark ? "dark" : "light";
  });

  const toggleTheme = () => {
    setMode((prevMode) => {
      const newMode = prevMode === "light" ? "dark" : "light";
      localStorage.setItem("theme", newMode);

      try {
        const userSettings = localStorage.getItem("userSettings");
        if (userSettings) {
          const parsed = JSON.parse(userSettings);
          parsed.display = parsed.display || {};
          parsed.display.theme = newMode;
          localStorage.setItem("userSettings", JSON.stringify(parsed));
        }
      } catch (error) {
        console.error("Error updating theme in user settings:", error);
      }

      return newMode;
    });
  };

  const setTheme = (themeMode) => {
    setMode(themeMode);
    localStorage.setItem("theme", themeMode);

    try {
      const userSettings = localStorage.getItem("userSettings");
      if (userSettings) {
        const parsed = JSON.parse(userSettings);
        parsed.display = parsed.display || {};
        parsed.display.theme = themeMode;
        localStorage.setItem("userSettings", JSON.stringify(parsed));
      }
    } catch (error) {
      console.error("Error updating theme in user settings:", error);
    }
  };

  const theme = useMemo(() => {
    const isDark = mode === "dark";

    return createTheme({
      palette: {
        mode,
        primary: {
          main: isDark ? "#90caf9" : "#667eea",
          light: isDark ? "#e3f2fd" : "#a3bffa",
          dark: isDark ? "#42a5f5" : "#5a67d8",
        },
        secondary: {
          main: isDark ? "#ce93d8" : "#764ba2",
          light: isDark ? "#f3e5f5" : "#9d7bb8",
          dark: isDark ? "#ab47bc" : "#5d3a7c",
        },
        background: {
          default: isDark ? "#0f172a" : "#f5f7fa",
          paper: isDark ? "#1e293b" : "#ffffff",
        },
        text: {
          primary: isDark ? "#f1f5f9" : "#2d3748",
          secondary: isDark ? "#94a3b8" : "#718096",
        },
        divider: isDark ? "rgba(255, 255, 255, 0.12)" : "rgba(0, 0, 0, 0.12)",
        ...(isDark && {
          action: {
            active: "#ffffff",
            hover: "rgba(255, 255, 255, 0.08)",
            selected: "rgba(255, 255, 255, 0.16)",
            disabled: "rgba(255, 255, 255, 0.3)",
            disabledBackground: "rgba(255, 255, 255, 0.12)",
          },
        }),
      },
      typography: {
        fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
        h1: {
          fontSize: "2.5rem",
          fontWeight: 700,
        },
        h2: {
          fontSize: "2rem",
          fontWeight: 700,
        },
        h3: {
          fontSize: "1.75rem",
          fontWeight: 600,
        },
        h4: {
          fontSize: "1.5rem",
          fontWeight: 600,
        },
        h5: {
          fontSize: "1.25rem",
          fontWeight: 600,
        },
        h6: {
          fontSize: "1rem",
          fontWeight: 600,
        },
        body1: {
          fontSize: "1rem",
        },
        body2: {
          fontSize: "0.875rem",
        },
      },
      shape: {
        borderRadius: 12,
      },
      shadows: isDark
        ? [
            "none",
            "0px 2px 1px -1px rgba(0,0,0,0.2),0px 1px 1px 0px rgba(0,0,0,0.14),0px 1px 3px 0px rgba(0,0,0,0.12)",
            "0px 3px 1px -2px rgba(0,0,0,0.2),0px 2px 2px 0px rgba(0,0,0,0.14),0px 1px 5px 0px rgba(0,0,0,0.12)",
            ...Array(22).fill("none"),
          ]
        : [
            "none",
            "0px 2px 1px -1px rgba(0,0,0,0.2),0px 1px 1px 0px rgba(0,0,0,0.14),0px 1px 3px 0px rgba(0,0,0,0.12)",
            "0px 3px 1px -2px rgba(0,0,0,0.2),0px 2px 2px 0px rgba(0,0,0,0.14),0px 1px 5px 0px rgba(0,0,0,0.12)",
            ...Array(22).fill("none"),
          ],
      components: {
        MuiButton: {
          styleOverrides: {
            root: {
              textTransform: "none",
              fontWeight: 500,
              borderRadius: 10,
              padding: "8px 16px",
              transition: "all 0.2s ease",
            },
            contained: {
              boxShadow: "none",
              "&:hover": {
                boxShadow: isDark
                  ? "0px 4px 8px rgba(0, 0, 0, 0.4)"
                  : "0px 4px 12px rgba(102, 126, 234, 0.2)",
                transform: "translateY(-2px)",
              },
            },
            outlined: {
              borderWidth: "2px",
              "&:hover": {
                borderWidth: "2px",
              },
            },
          },
        },
        MuiPaper: {
          styleOverrides: {
            root: {
              backgroundImage: "none",
              backdropFilter: isDark ? "blur(20px)" : "blur(10px)",
              backgroundColor: isDark
                ? "rgba(30, 41, 59, 0.9)"
                : "rgba(255, 255, 255, 0.95)",
              border: isDark
                ? "1px solid rgba(255, 255, 255, 0.1)"
                : "1px solid rgba(255, 255, 255, 0.2)",
              transition: "all 0.3s ease",
            },
            elevation1: {
              boxShadow: isDark
                ? "0 8px 32px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.05)"
                : "0 8px 32px rgba(0, 0, 0, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.6)",
            },
          },
        },
        MuiCard: {
          styleOverrides: {
            root: {
              borderRadius: 16,
              transition: "all 0.3s ease",
              "&:hover": {
                transform: "translateY(-4px)",
                boxShadow: isDark
                  ? "0 16px 40px rgba(0, 0, 0, 0.4)"
                  : "0 16px 40px rgba(102, 126, 234, 0.15)",
              },
            },
          },
        },
        MuiAppBar: {
          styleOverrides: {
            root: {
              backdropFilter: "blur(20px)",
              backgroundColor: isDark
                ? "rgba(15, 23, 42, 0.8)"
                : "rgba(255, 255, 255, 0.9)",
              borderBottom: isDark
                ? "1px solid rgba(255, 255, 255, 0.1)"
                : "1px solid rgba(255, 255, 255, 0.2)",
              boxShadow: "none",
            },
          },
        },
        MuiTextField: {
          styleOverrides: {
            root: {
              "& .MuiOutlinedInput-root": {
                borderRadius: 10,
                backgroundColor: isDark
                  ? "rgba(255, 255, 255, 0.05)"
                  : "rgba(255, 255, 255, 0.8)",
                transition: "all 0.2s ease",
                "&:hover": {
                  backgroundColor: isDark
                    ? "rgba(255, 255, 255, 0.08)"
                    : "rgba(255, 255, 255, 0.9)",
                },
              },
            },
          },
        },
        MuiSwitch: {
          styleOverrides: {
            track: {
              backgroundColor: isDark ? "#475569" : "#cbd5e0",
            },
            switchBase: {
              "&.Mui-checked": {
                color: isDark ? "#90caf9" : "#667eea",
              },
              "&.Mui-checked + .MuiSwitch-track": {
                backgroundColor: isDark ? "#90caf9" : "#667eea",
                opacity: 1,
              },
            },
          },
        },
        MuiSelect: {
          styleOverrides: {
            root: {
              borderRadius: 10,
            },
          },
        },
        MuiMenuItem: {
          styleOverrides: {
            root: {
              borderRadius: 8,
              margin: "2px 8px",
              "&:hover": {
                backgroundColor: isDark
                  ? "rgba(144, 202, 249, 0.1)"
                  : "rgba(102, 126, 234, 0.1)",
              },
              "&.Mui-selected": {
                backgroundColor: isDark
                  ? "rgba(144, 202, 249, 0.2)"
                  : "rgba(102, 126, 234, 0.15)",
                "&:hover": {
                  backgroundColor: isDark
                    ? "rgba(144, 202, 249, 0.3)"
                    : "rgba(102, 126, 234, 0.25)",
                },
              },
            },
          },
        },
        MuiTab: {
          styleOverrides: {
            root: {
              textTransform: "none",
              fontWeight: 500,
              borderRadius: 10,
              "&.Mui-selected": {
                backgroundColor: isDark
                  ? "rgba(144, 202, 249, 0.15)"
                  : "rgba(102, 126, 234, 0.12)",
              },
            },
          },
        },
        MuiIconButton: {
          styleOverrides: {
            root: {
              transition: "all 0.2s ease",
              "&:hover": {
                backgroundColor: isDark
                  ? "rgba(255, 255, 255, 0.08)"
                  : "rgba(102, 126, 234, 0.1)",
                transform: "scale(1.1)",
              },
            },
          },
        },
        MuiAvatar: {
          styleOverrides: {
            root: {
              background: isDark
                ? "linear-gradient(135deg, #90caf9 0%, #ce93d8 100%)"
                : "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            },
          },
        },
        MuiChip: {
          styleOverrides: {
            root: {
              fontWeight: 600,
            },
          },
        },
      },
    });
  }, [mode]);

  useEffect(() => {
    const root = document.documentElement;
    const isDark = mode === "dark";

    root.setAttribute("data-theme", mode);

    if (isDark) {
      root.style.setProperty(
        "--dark-gradient",
        "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
      );
      root.style.setProperty("--glass-bg", "rgba(30, 41, 59, 0.9)");
      root.style.setProperty("--glass-border", "rgba(255, 255, 255, 0.1)");
      root.style.setProperty("--text-primary", "#f1f5f9");
      root.style.setProperty("--text-secondary", "#94a3b8");
      root.style.setProperty("--text-light", "#64748b");
      root.style.setProperty("--shadow-soft", "rgba(0, 0, 0, 0.3)");
      root.style.setProperty("--bg-circle-color", "rgba(56, 189, 248, 0.1)");

      root.style.setProperty("--card-bg", "rgba(30, 41, 59, 0.9)");
      root.style.setProperty("--border-color", "rgba(255, 255, 255, 0.1)");
      root.style.setProperty("--shadow-color", "rgba(0, 0, 0, 0.3)");
      root.style.setProperty("--divider-color", "rgba(255, 255, 255, 0.12)");

      document.body.style.backgroundColor = "#0f172a";
      document.body.style.color = "#f1f5f9";
    } else {
      root.style.setProperty(
        "--dark-gradient",
        "linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)",
      );
      root.style.setProperty("--glass-bg", "rgba(255, 255, 255, 0.85)");
      root.style.setProperty("--glass-border", "rgba(0, 0, 0, 0.1)");
      root.style.setProperty("--text-primary", "#1e293b");
      root.style.setProperty("--text-secondary", "#475569");
      root.style.setProperty("--text-light", "#64748b");
      root.style.setProperty("--shadow-soft", "rgba(0, 0, 0, 0.08)");
      root.style.setProperty("--bg-circle-color", "rgba(102, 126, 234, 0.1)");

      root.style.setProperty("--card-bg", "rgba(255, 255, 255, 0.95)");
      root.style.setProperty("--border-color", "rgba(0, 0, 0, 0.1)");
      root.style.setProperty("--shadow-color", "rgba(0, 0, 0, 0.08)");
      root.style.setProperty("--divider-color", "rgba(0, 0, 0, 0.12)");

      document.body.style.backgroundColor = "#f5f7fa";
      document.body.style.color = "#2d3748";
    }

    const event = new CustomEvent("themeChanged", { detail: mode });
    window.dispatchEvent(event);

    console.log(`Theme changed to: ${mode}, CSS variables updated.`);
  }, [mode]);

  const value = {
    mode,
    toggleTheme,
    setTheme,
    isDark: mode === "dark",
  };

  return (
    <ThemeContext.Provider value={value}>
      <MuiThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </MuiThemeProvider>
    </ThemeContext.Provider>
  );
};

export const useThemeMode = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useThemeMode must be used within a ThemeProvider");
  }
  return context;
};
