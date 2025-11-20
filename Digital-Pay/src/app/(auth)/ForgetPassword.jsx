import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Modal,
  Dimensions,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { moderateScale } from "react-native-size-matters";
import {
  changePassSendOtp,
  resetPassword,
  forgotverifyOtp,
} from "../services/LoginServices";
import { router } from "expo-router";

const { width } = Dimensions.get("window");

const ForgetPassword = () => {
  const [email, setEmail] = useState("");
  const [errorModal, setErrorModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [showOtpForm, setShowOtpForm] = useState(false);
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const inputRefs = useRef([]);
  const [loading, setLoading] = useState(false);
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [timer, setTimer] = useState(0);
  const [isResendDisabled, setIsResendDisabled] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setNewConfirmPassword] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [successModal, setSuccessModal] = useState(false);

  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => setTimer((prev) => prev - 1), 1000);
      return () => clearInterval(interval);
    } else {
      setIsResendDisabled(false);
    }
  }, [timer]);

  const formatTime = () => {
    const minutes = Math.floor(timer / 60);
    const seconds = timer % 60;
    return `${minutes}:${seconds < 10 ? `0${seconds}` : seconds}`;
  };

  const handleChangeText = (text, index) => {
    if (text.length > 1) return;
    const newOtp = [...otp];
    newOtp[index] = text;
    setOtp(newOtp);
    if (text && index < 5) inputRefs.current[index + 1].focus();
  };

  const handleBackspace = (text, index) => {
    if (!text && index > 0) inputRefs.current[index - 1].focus();
  };

  const handleEmail = async () => {
    const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(email)) {
      setErrorMessage("Please Insert Valid Email Id");
      setErrorModal(true);
      return;
    }
    setLoading(true);
    try {
      const response = await changePassSendOtp({ email });
      if (response.status === "SUCCESS") {
        setShowOtpForm(true);
        setTimer(300);
        setIsResendDisabled(true);
      }
    } catch (e) {
      setErrorMessage("Something went wrong!");
      setErrorModal(true);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    const otpInString = otp.join("");
    if (otpInString.length !== 6) {
      setErrorMessage("Please Insert Valid OTP");
      setErrorModal(true);
      return;
    }
    setVerifyLoading(true);
    try {
      const response = await forgotverifyOtp({ email, otp: otpInString });
      if (response.status === "SUCCESS") setShowChangePassword(true);
      else {
        setErrorMessage("Please Insert Valid Otp"); // Corrected here
        setErrorModal(true);
      }
    } catch (e) {
      setErrorMessage("Error verifying OTP");
      setErrorModal(true);
    } finally {
      setVerifyLoading(false);
    }
  };

  const changePasswordHandle = async () => {
    if (newPassword !== confirmPassword) {
      setErrorMessage("New Password & Confirm Password Does Not Match!");
      setErrorModal(true);
      return;
    }
    try {
      const response = await resetPassword({ email, newPassword });
      if (response.status === "SUCCESS") {
        setSuccessMessage("Password reset successfully.");
        setSuccessModal(true);
      }
    } catch (e) {
      setErrorMessage("Failed to reset password.");
      setErrorModal(true);
    }
  };

  const navigateToLogin = () => {
    setSuccessModal(false);
    router.push("/(auth)/Login");
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <LinearGradient colors={["#00C853", "#1E88E5"]} style={{ flex: 1 }}>
        <View style={styles.mainContainer}>
          {!showOtpForm && !showChangePassword && (
            <>
              <Text style={styles.title}>Forgot Your Password?</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter your email"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />
              {loading ? (
                <ActivityIndicator size="large" color="#fff" />
              ) : (
                <TouchableOpacity style={styles.button} onPress={handleEmail}>
                  <Text style={styles.buttonText}>Send OTP</Text>
                </TouchableOpacity>
              )}
            </>
          )}

          {showOtpForm && !showChangePassword && (
            <>
              <Text style={styles.title}>Enter OTP</Text>
              <View style={styles.otpContainer}>
                {otp.map((digit, index) => (
                  <TextInput
                    key={index}
                    ref={(el) => (inputRefs.current[index] = el)}
                    style={styles.otpBox}
                    keyboardType="number-pad"
                    maxLength={1}
                    value={digit}
                    onChangeText={(text) => handleChangeText(text, index)}
                    onKeyPress={({ nativeEvent }) => {
                      if (nativeEvent.key === "Backspace")
                        handleBackspace(digit, index);
                    }}
                  />
                ))}
              </View>
              <Text style={styles.timerText}>
                OTP Expires in: {formatTime()}
              </Text>
              {verifyLoading ? (
                <ActivityIndicator size="large" color="#fff" />
              ) : (
                <TouchableOpacity
                  style={styles.button}
                  onPress={handleVerifyOtp}
                >
                  <Text style={styles.buttonText}>Verify OTP</Text>
                </TouchableOpacity>
              )}
            </>
          )}

          {showChangePassword && (
            <>
              <Text style={styles.title}>Change Your Password</Text>
              <TextInput
                style={styles.input}
                placeholder="New Password"
                value={newPassword}
                onChangeText={setNewPassword}
              />
              <TextInput
                style={styles.input}
                placeholder="Confirm Password"
                value={confirmPassword}
                onChangeText={setNewConfirmPassword}
              />
              <TouchableOpacity
                style={styles.button}
                onPress={changePasswordHandle}
              >
                <Text style={styles.buttonText}>Change Password</Text>
              </TouchableOpacity>
            </>
          )}

          <Modal transparent visible={errorModal} animationType="fade">
            <View style={styles.modalBackground}>
              <View style={styles.modalContainer}>
                <Text>{errorMessage}</Text>
                <TouchableOpacity
                  onPress={() => setErrorModal(false)}
                  style={styles.modalButton}
                >
                  <Text style={{ color: "#fff" }}>Ok</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>

          <Modal transparent visible={successModal} animationType="fade">
            <View style={styles.modalBackground}>
              <View style={styles.modalContainer}>
                <Text>{successMessage}</Text>
                <TouchableOpacity
                  onPress={navigateToLogin}
                  style={styles.modalButton}
                >
                  <Text style={{ color: "#fff" }}>Ok</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>
        </View>
      </LinearGradient>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    padding: moderateScale(20),
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    color: "#fff",
    fontSize: moderateScale(20),
    fontWeight: "bold",
    marginBottom: moderateScale(15),
    textAlign: "center",
  },
  input: {
    width: width * 0.85,
    backgroundColor: "#fff",
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
    marginVertical: 10,
  },
  button: {
    backgroundColor: "#2E5077",
    paddingVertical: 12,
    width: width * 0.85,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 10,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: moderateScale(16),
  },
  otpContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginVertical: 15,
  },
  otpBox: {
    width: 50,
    height: 50,
    borderWidth: 1,
    borderColor: "#ccc",
    textAlign: "center",
    fontSize: 20,
    borderRadius: 8,
    marginHorizontal: 5,
    backgroundColor: "#fff",
  },
  timerText: {
    color: "#fff",
    marginBottom: 10,
  },
  modalBackground: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalContainer: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 10,
    width: width * 0.8,
    alignItems: "center",
  },
  modalButton: {
    marginTop: 15,
    backgroundColor: "#2E5077",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
});

export default ForgetPassword;
