import { CameraView, useCameraPermissions } from "expo-camera";
import { Stack, useRouter } from "expo-router";
import {
  AppState,
  StyleSheet,
  BackHandler,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useEffect, useRef, useState, useCallback } from "react";
import { useFocusEffect } from "@react-navigation/native";

export default function BarCodeScanner() {
  const qrLock = useRef(false);
  const appState = useRef(AppState.currentState);
  const [permission, requestPermission] = useCameraPermissions();
  const [isActive, setIsActive] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const granted = permission?.granted;
  const router = useRouter();

  // App state change (background → active)
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextAppState) => {
      if (
        appState.current.match(/inactive|background/) &&
        nextAppState === "active"
      ) {
        qrLock.current = false;
      }
      appState.current = nextAppState;
    });

    return () => {
      subscription.remove();
    };
  }, []);

  // Handle back button
  useFocusEffect(
    useCallback(() => {
      setIsActive(true);
      const backAction = () => {
        setIsActive(false);
        router.replace("/(main)/WalletToWallet");
        return true;
      };
      const backHandler = BackHandler.addEventListener(
        "hardwareBackPress",
        backAction
      );
      return () => {
        setIsActive(false);
        backHandler.remove();
      };
    }, [router])
  );

  // Request permission if not granted
  useEffect(() => {
    if (permission && !granted) {
      requestPermission();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [permission, granted]);

  // Extract UPI details
  const extractDetails = (upiUrl) => {
    try {
      const urlParams = new URLSearchParams(upiUrl.split("?")[1]);
      const payeeAddress = urlParams.get("pa");
      const payeeName = urlParams.get("pn");

      let mobileNumber = null;
      if (payeeAddress) {
        const mobileMatch = payeeAddress.match(/\d{10}/);
        mobileNumber = mobileMatch ? mobileMatch[0] : null;
      }

      return { mobileNumber, payeeName, payeeAddress };
    } catch (error) {
      console.error("Error extracting details:", error);
      return { mobileNumber: null, payeeName: null, payeeAddress: null };
    }
  };

  // Handle QR scan
  const handleBarcodeScanned = ({ data }) => {
    if (data && !qrLock.current) {
      qrLock.current = true;
      setErrorMessage("");

      if (data.startsWith("upi://pay")) {
        const { mobileNumber, payeeName, payeeAddress } = extractDetails(data);

        const params = {
          name: payeeName || "Unknown",
          mobile: mobileNumber || "",
          upi: payeeAddress || "",
        };

        router.push({
          pathname: "/(main)/WalletToWallet",
          params,
        });
      } else {
        setErrorMessage("Not a valid UPI QR code");
        setTimeout(() => {
          setErrorMessage("");
          qrLock.current = false;
        }, 3000);
      }
    }
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <Stack.Screen
        options={{
          title: "Scanner",
          headerShown: false,
        }}
      />

      {isActive && (
        <CameraView
          style={StyleSheet.absoluteFillObject}
          facing="back"
          onBarcodeScanned={isActive ? handleBarcodeScanned : undefined}
        />
      )}

      {errorMessage ? (
        <View style={styles.messageContainer}>
          <Text style={styles.errorText}>{errorMessage}</Text>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  messageContainer: {
    position: "absolute",
    bottom: 60,
    alignSelf: "center",
    backgroundColor: "rgba(0,0,0,0.7)",
    padding: 12,
    borderRadius: 8,
  },
  errorText: {
    color: "white",
    fontSize: 16,
  },
});
