import React, { useEffect, useState, useCallback } from "react";
import {
  StyleSheet,
  Text,
  View,
  Platform,
  TouchableOpacity,
} from "react-native";
import { io } from "socket.io-client";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { wallet_balance } from "../../app/services/LoginServices";
import { moderateScale } from "react-native-size-matters";

// const SOCKET_URL = "https://dpm-project-k7na.onrender.com";
const SOCKET_URL = "http://localhost:4545/";


const ShowBalance = () => {
  const [balance, setBalance] = useState("Loading...");
  const [showWalletBalance, setShowWalletBalance] = useState(false);

  const fetchWalletBalance = useCallback(async () => {
    try {
      let data;

      if (Platform.OS === "web") {
        const rawData = global.localStorage.getItem("myData");
        data = rawData ? JSON.parse(rawData) : null;
      } else {
        const rawData = await AsyncStorage.getItem("myData");
        data = rawData ? JSON.parse(rawData) : null;
      }

      if (data?.id) {
        const response = await wallet_balance(data.id);
        if (response?.data && response.data.length > 0) {
          setBalance(response.data[0].balance);
        } else {
          setBalance("0");
        }
      } else {
        console.log("No stored data or invalid ID");
      }
    } catch (error) {
      console.error("Error retrieving stored data:", error);
    }
  }, []); // useCallback ensures stable reference

  useEffect(() => {
    const socket = io(SOCKET_URL, {
      transports: ["websocket"],
      forceNew: true,
      reconnectionAttempts: 5,
      timeout: 3000,
    });

    socket.on("connect", () => console.log("Connected to Socket.IO server"));
    socket.on("fetchWalletBalance", () => fetchWalletBalance());
    socket.on("disconnect", () =>
      console.log("Disconnected from Socket.IO server")
    );
    socket.on("connect_error", (err) =>
      console.error("Socket connection error:", err)
    );

    return () => socket.disconnect();
  }, [fetchWalletBalance]);

  useEffect(() => {
    fetchWalletBalance();
  }, [fetchWalletBalance]);

  return (
    <View style={styles.container}>
      <View style={styles.balanceWrapper}>
        <TouchableOpacity
          onPress={() => setShowWalletBalance(!showWalletBalance)}
        >
          <View style={styles.balanceContainer}>
            {showWalletBalance ? (
              <Text style={styles.balanceText}>₹ {balance}</Text>
            ) : (
              <Text style={styles.buttonText}>Show Balance</Text>
            )}
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default ShowBalance;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: moderateScale(20),
  },
  balanceWrapper: {
    alignSelf: "flex-end",
    height: moderateScale(55),
    width: moderateScale(135),
  },
  balanceContainer: {
    paddingVertical: moderateScale(10),
    paddingHorizontal: moderateScale(20),
    borderRadius: moderateScale(10),
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 2 },
    elevation: 5,
    backgroundColor: "#2E5077",
    justifyContent: "center",
    alignItems: "center",
  },
  balanceText: {
    fontSize: moderateScale(15),
    color: "white",
  },
  buttonText: {
    fontSize: moderateScale(15),
    color: "#fff",
  },
});
