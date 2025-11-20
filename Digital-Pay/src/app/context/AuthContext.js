// context/AuthContext.js
import { createContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { jwtDecode } from "jwt-decode";
import { router } from "expo-router";
import { Platform } from "react-native";

export const AuthContext = createContext();

const storage = Platform.OS === "web" ? global.localStorage : AsyncStorage;

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const token = Platform.OS === "web"
          ? storage.getItem("token")
          : await storage.getItem("token");

        if (token) {
          const decoded = jwtDecode(token);
          const currentTime = Math.floor(Date.now() / 1000);

          if (decoded.exp && decoded.exp < currentTime) {
            // Token expired
            await AsyncStorage.clear();
            setUser(null);
            router.replace("/(auth)/Login");
          } else {
            setUser(decoded);
          }
        }
      } catch (err) {
        console.error("Auth load error", err);
        setUser(null);
      } finally {
        setAuthLoading(false);
      }
    };

    loadUser();
  }, []);

  const login = async (token) => {
    try {
      // Save token
      if (Platform.OS === "web") {
        storage.setItem("token", token);
      } else {
        await storage.setItem("token", token);
      }

      const decoded = jwtDecode(token);
      setUser(decoded);
    } catch (err) {
      console.error("Login error:", err);
    }
  };

  const logout = async () => {
    try {
      if (Platform.OS === "web") {
        storage.removeItem("token");
      } else {
        await AsyncStorage.clear();
      }
      setUser(null);
      router.replace("/(auth)/Login");
    } catch (err) {
      console.error("Logout error:", err);
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, authLoading }}>
      {children}
    </AuthContext.Provider>
  );
};
