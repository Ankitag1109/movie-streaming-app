import React, { createContext, useState, useEffect, useCallback } from "react";
import { debugAuth } from "../utils/debugAuth";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUserFromStorage = useCallback(() => {
    try {
      debugAuth("AuthContext", "Loading user from storage");

      const token = localStorage.getItem("token");
      const userData = localStorage.getItem("user");

      if (token && userData) {
        const parsedUser = JSON.parse(userData);
        debugAuth("AuthContext", "User loaded from storage", parsedUser);
        setUser(parsedUser);
      } else {
        debugAuth("AuthContext", "No user data in storage");
      }
    } catch (error) {
      console.error("Error loading user from storage:", error);
      debugAuth("AuthContext", "Error loading user", error.message);

      localStorage.removeItem("token");
      localStorage.removeItem("user");
      setUser(null);
    } finally {
      setLoading(false);
      debugAuth("AuthContext", "Auth loading completed", { loading: false });
    }
  }, []);

  useEffect(() => {
    loadUserFromStorage();
  }, [loadUserFromStorage]);

  const login = useCallback((data) => {
    debugAuth("AuthContext", "Login function called", data);

    if (!data || !data.token || !data.user) {
      debugAuth("AuthContext", "Invalid login data", data);
      console.error("Invalid login data");
      return;
    }

    try {
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      debugAuth("AuthContext", "User stored in localStorage", data.user);

      setUser(data.user);

      setTimeout(() => {
        setUser((prev) => ({ ...prev, ...data.user }));
        debugAuth("AuthContext", "User state updated");
      }, 50);
    } catch (error) {
      console.error("Error during login:", error);
      debugAuth("AuthContext", "Login error", error.message);
    }
  }, []);

  const register = useCallback((data) => {
    debugAuth("AuthContext", "Register function called", data);

    if (!data.token || !data.user) {
      console.error("Invalid registration data");
      return;
    }

    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
    setUser(data.user);

    debugAuth("AuthContext", "Registration completed", data.user);
  }, []);

  const logout = useCallback(() => {
    debugAuth("AuthContext", "Logout function called");

    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);

    debugAuth("AuthContext", "Logout completed");
  }, []);

  const isAdmin = useCallback(() => {
    const result = user && user.role === "admin";
    debugAuth("AuthContext", "isAdmin check", { userRole: user?.role, result });
    return result;
  }, [user]);

  const checkAuth = useCallback(() => {
    const token = localStorage.getItem("token");
    const userData = localStorage.getItem("user");
    const result = !!(token && userData);

    debugAuth("AuthContext", "checkAuth", {
      hasToken: !!token,
      hasUser: !!userData,
      result,
    });
    return result;
  }, []);

  const getCurrentUser = useCallback(() => {
    try {
      const userData = localStorage.getItem("user");
      const result = userData ? JSON.parse(userData) : null;

      debugAuth("AuthContext", "getCurrentUser", result);
      return result;
    } catch (error) {
      debugAuth("AuthContext", "getCurrentUser error", error.message);
      return null;
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        register,
        logout,
        isAdmin,
        checkAuth,
        getCurrentUser,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
