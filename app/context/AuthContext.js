"use client";

import { createContext, useContext, useState, useEffect } from "react";
import { apiPost } from "../../lib/api";
import toast from "react-hot-toast";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);         // { id, phone }
  const [token, setToken] = useState(null);       // session token
  const [loading, setLoading] = useState(false);
  const [initialized, setInitialized] = useState(false);

  // Load user on page refresh
  useEffect(() => {
    const savedToken = localStorage.getItem("token");
    const savedUser = localStorage.getItem("user");

    if (savedToken && savedUser)
    {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
    }

    setInitialized(true);
  }, []);

  // STEP 1 — Send OTP
  const sendOtp = async (mobile) => {
    setLoading(true);
    try
    {
      await apiPost("/auth/send-otp", { mobile });
      return true;
    } catch (err)
    {
      toast.error("Failed to send OTP");
      throw err;
    } finally
    {
      setLoading(false);
    }
  };

  // STEP 2 — Verify OTP
  const verifyOtp = async (mobile, otp) => {
    setLoading(true);
    try
    {
      const res = await apiPost("/auth/verify-otp", { mobile, otp });

      const t = res.token;
      const u = res.user;

      if (!t || !u)
      {
        throw new Error("Invalid response from server");
      }

      setUser(u);
      setToken(t);

      // store in localStorage
      localStorage.setItem("token", t);
      localStorage.setItem("user", JSON.stringify(u));

      return true;
    } catch (err)
    {
      throw err;
    } finally
    {
      setLoading(false);
    }
  };

  // LOGOUT
  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        initialized,
        isAuthenticated: !!user,
        sendOtp,
        verifyOtp,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
