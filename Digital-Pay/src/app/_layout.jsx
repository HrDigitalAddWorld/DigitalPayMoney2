// import { View, Text } from "react-native";
import React, { useEffect, useState } from "react";
import { Redirect, Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import AsyncStorage from "@react-native-async-storage/async-storage";

SplashScreen.preventAutoHideAsync();

const Root = () => {
  const [isLogin, setIsLogin] = useState(null);

  useEffect(() => {
    const prepareApp = async () => {
      try {
        // Token read karo
        const storedToken = await AsyncStorage.getItem("token");
        setIsLogin(!!storedToken);
      } catch (err) {
        console.warn("Splash load error", err);
        setIsLogin(false);
      } finally {
        await SplashScreen.hideAsync();
      }
    };

    prepareApp();
  }, []);

  if (isLogin === null) return null;

  return (
    <>
      <Stack screenOptions={{ headerShown: false }} />
      <Redirect href={isLogin ? "/(main)" : "/(auth)"} />
    </>
  );
};

export default Root;
