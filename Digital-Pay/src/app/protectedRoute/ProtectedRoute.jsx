import React, { useEffect, useState } from "react";
import { View, ActivityIndicator, Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";

const storage = Platform.OS === "web" ? global.localStorage : AsyncStorage;

const ProtectedRoute = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = await storage.getItem("myData");

        if (token) {
          // Parse the token data
          const decoded = JSON.parse(token);

          const currentTime = Math.floor(Date.now() / 1000); // current time in seconds
          const tokenExpirationTime = decoded.iat + 10; // Add 10 seconds to `iat` (issued at time)
          const isExpired = currentTime > tokenExpirationTime; // check if current time exceeds the expiration time

          if (isExpired) {
            console.log("Token expired, logging out...");
            await AsyncStorage.clear(); // Clear the stored data
            router.replace("/(auth)/Login"); // Redirect to login
          } else {
            setIsAuthenticated(true); // Token is valid, allow access
          }
        } else {
          // If there's no token, redirect to login
          router.replace("/(auth)/Login");
        }
      } catch (err) {
        console.error("Error checking auth:", err);
        router.replace("/(auth)/Login"); // If error, redirect to login
      } finally {
        setIsLoading(false); // Stop loading state
      }
    };

    checkAuth();
  }, []);

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#00C853" />
      </View>
    );
  }

  // If authenticated, render the children (main content)
  return isAuthenticated ? children : null;
};

export default ProtectedRoute;
