import React, { createContext, useState, useContext, useEffect } from "react";
import {
  loginUser,
  registerUser,
  logoutUser,
  getProfile,
  updateProfile,
  changePassword,
} from "../Services/api";

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const initializeAuth = async () => {
      const token = localStorage.getItem("access_token");
      const storedUser = localStorage.getItem("user");

      if (token && storedUser) {
        try {
          const profileData = await getProfile();
          setUser(profileData);
          localStorage.setItem("user", JSON.stringify(profileData));
        } catch (err) {
          console.log("Token Validation Failed: ", err);
          localStorage.removeItem("access_token");
          localStorage.removeItem("refresh_token");
          localStorage.removeItem("user");
          setUser(null);
        }
      }
      setLoading(false);
    };
    initializeAuth();
  }, []);

  const register = async (userData) => {
    setError(null);
    try {
      const response = await registerUser(userData);
      const { user: userInfo, access_token, refresh_token } = response;

      localStorage.setItem("access_token", access_token);
      localStorage.setItem("refresh_token", refresh_token);
      localStorage.setItem("user", JSON.stringify(userInfo));
      setUser(userInfo);

      return { success: true, data: userInfo };
    } catch (err) {
      const errorMessage = err.response?.data || {
        error: "Registration failed",
      };
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  const login = async (email, password) => {
    setError(null);
    try {
      const response = await loginUser({ email, password });
      const { user: userInfo, access_token, refresh_token } = response;

      localStorage.setItem("access_token", access_token);
      localStorage.setItem("refresh_token", refresh_token);
      localStorage.setItem("user", JSON.stringify(userInfo));
      setUser(userInfo);

      return { success: true, data: userInfo };
    } catch (err) {
      const errorMessage = err.response?.data || { error: "Login failed" };
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  const logout = async () => {
    const refreshToken = localStorage.getItem("refresh_token");
    try {
      if (refreshToken) {
        await logoutUser(refreshToken);
      }
    } catch (err) {
      console.error("Logout error: ", err);
    } finally {
      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");
      localStorage.removeItem("user");
      setUser(null);
    }
  };

  const updateUserProfile = async (profileData) => {
    setError(null);
    try {
      const updatedUser = await updateProfile(profileData);
      setUser(updatedUser);
      localStorage.setItem("user", JSON.stringify(updatedUser));
      return { success: true, data: updatedUser };
    } catch (err) {
      const errorMessage = err.response?.data || {
        error: "Profile update failed",
      };
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  const updatePassword = async (passwordData) => {
    setError(null);
    try {
      await changePassword(passwordData);
      return { success: true, message: "Password changed successfully" };
    } catch (err) {
      const errorMessage = err.response?.data || {
        error: "Password change failed",
      };
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  const value = {
    user,
    loading,
    error,
    register,
    login,
    logout,
    updateUserProfile,
    updatePassword,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
