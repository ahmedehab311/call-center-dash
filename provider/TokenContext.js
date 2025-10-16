"use client";
import { createContext, useContext, useState, useEffect } from "react";
import Cookies from "js-cookie";

const AuthContext = createContext();

export const TokenProvider = ({ children }) => {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [loadingToken, setLoadingToken] = useState(true);

  useEffect(() => {
    const storedToken = Cookies.get("token");
    const storedUser = localStorage.getItem("user");
    if (storedToken) setToken(storedToken);
    if (storedUser) {
      try {   
        setUser(storedUser);
      } catch (err) {
        console.error("Invalid user cookie data:", err);
      }
    }
    setLoadingToken(false);
  }, []);

  return (
    <AuthContext.Provider value={{ token, user, setToken, setUser, loadingToken }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
