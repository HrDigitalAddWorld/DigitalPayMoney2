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
import React, { useRef, useState, useEffect } from "react";
import { LinearGradient } from "expo-linear-gradient";
import { moderateScale } from "react-native-size-matters";
import { sendOtp, verifyOtp } from "../services/LoginServices";
import { router } from "expo-router";

const { width } = Dimensions.get("window");

const CreateAccount = () => {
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

  const [formUser, setFormUser] = useState({
    email: "",
    name: "",
    phone: "",
    password: "",
    dob: "",
    address: "",
    refrel_code: "",
    kyc_verified: false,
  });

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

  const handleEmail = async () => {
    const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(email)) {
      setErrorMessage("Please Insert Valid Email Id");
      setErrorModal(true);
      return;
    }
    try {
      setLoading(true);
      const response = await sendOtp({ email });
      if (response?.data?.status === "SUCCESS") {
        setFormUser((prev) => ({ ...prev, email }));
        setShowOtpForm(true);
        setTimer(300);
        setIsResendDisabled(true);
      }
    } catch (e) {
      console.log(e);
      setErrorMessage("Failed to send OTP. Try again!");
      setErrorModal(true);
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    setLoading(true);
    try {
      const response = await sendOtp({ email });
      if (response?.data?.status === "SUCCESS") {
        setOtp(["", "", "", "", "", ""]);
        setTimer(300);
        setIsResendDisabled(true);
      }
    } catch (e) {
      console.log(e);
      setErrorMessage("Failed to resend OTP. Try again!");
      setErrorModal(true);
    } finally {
      setLoading(false);
    }
  };

  const handleChangeText = (text, index) => {
    if (text.length > 1) return;
    const newOtp = [...otp];
    newOtp[index] = text;
    setOtp(newOtp);
    if (text && index < 5) inputRefs.current[index + 1]?.focus();
  };

  const handleBackspace = (text, index) => {
    if (!text && index > 0) inputRefs.current[index - 1]?.focus();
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
      const response = await verifyOtp({ email, otp: otpInString });
      if (response?.data?.status === "SUCCESS") {
        router.push({
          pathname: "/(auth)/UserCreate",
          params: { email },
        });
      } else {
        setErrorMessage("Email id is already used or OTP is invalid");
        setErrorModal(true);
      }
    } catch (e) {
      console.log(e);
      setErrorMessage("OTP verification failed. Try again!");
      setErrorModal(true);
    } finally {
      setVerifyLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <LinearGradient
        colors={["#4CAF50", "#1E88E5"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ flex: 1 }}
      >
        <View style={styles.mainContainer}>
          <Text style={styles.headerText}>Create Your Account</Text>

          <View style={styles.inputFieldContainer}>
            <Text style={styles.subHeaderText}>Email Verification</Text>

            {!showOtpForm ? (
              <>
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
                  <TouchableOpacity
                    style={styles.otpSendButton}
                    onPress={handleEmail}
                  >
                    <Text style={styles.buttonText}>Verify Your Email</Text>
                  </TouchableOpacity>
                )}
              </>
            ) : (
              <>
                <Text style={styles.subHeaderText}>Enter OTP</Text>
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
                <Text style={styles.otpText}>OTP Expires in: {formatTime()}</Text>

                {verifyLoading ? (
                  <ActivityIndicator size="large" color="#fff" />
                ) : (
                  <>
                    <TouchableOpacity
                      style={styles.verifyButton}
                      onPress={handleVerifyOtp}
                    >
                      <Text style={styles.buttonText}>Verify OTP</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[
                        styles.resendButton,
                        isResendDisabled ? styles.disabledButton : {},
                      ]}
                      disabled={isResendDisabled}
                      onPress={handleResendOTP}
                    >
                      <Text style={styles.buttonText}>Resend OTP</Text>
                    </TouchableOpacity>
                  </>
                )}
              </>
            )}
          </View>

          <Modal
            animationType="fade"
            transparent={true}
            visible={errorModal}
            onRequestClose={() => setErrorModal(false)}
          >
            <View style={styles.modalBackground}>
              <View style={styles.modalContainer}>
                <Text style={styles.modalText}>{errorMessage}</Text>
                <TouchableOpacity onPress={() => setErrorModal(false)}>
                  <Text style={styles.closeButton}>Ok</Text>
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
    margin: moderateScale(10),
    borderRadius: 15,
  },
  headerText: {
    fontSize: moderateScale(24),
    fontWeight: "bold",
    color: "#fff",
    textAlign: "center",
    marginBottom: moderateScale(20),
  },
  subHeaderText: {
    fontSize: moderateScale(18),
    fontWeight: "600",
    color: "#fff",
    textAlign: "center",
    marginBottom: moderateScale(15),
  },
  inputFieldContainer: {
    width: "100%",
    gap: moderateScale(15),
  },
  input: {
    borderWidth: 1,
    borderColor: "#fff",
    backgroundColor: "rgba(255,255,255,0.2)",
    padding: moderateScale(12),
    marginVertical: 10,
    borderRadius: 10,
    color: "#fff",
  },
  otpSendButton: {
    backgroundColor: "#1976D2",
    paddingVertical: moderateScale(12),
    borderRadius: 25,
    alignItems: "center",
    marginTop: 10,
  },
  verifyButton: {
    backgroundColor: "#388E3C",
    paddingVertical: moderateScale(12),
    borderRadius: 25,
    alignItems: "center",
    marginTop: 15,
  },
  resendButton: {
    backgroundColor: "#0288D1",
    paddingVertical: moderateScale(12),
    borderRadius: 25,
    alignItems: "center",
    marginTop: 10,
  },
  disabledButton: {
    backgroundColor: "#757575",
  },
  buttonText: {
    color: "#fff",
    fontSize: moderateScale(16),
    fontWeight: "600",
  },
  otpContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginVertical: moderateScale(20),
  },
  otpBox: {
    width: moderateScale(50),
    height: moderateScale(50),
    borderWidth: 1,
    borderColor: "#fff",
    textAlign: "center",
    fontSize: moderateScale(20),
    borderRadius: 10,
    marginHorizontal: 5,
    color: "#fff",
  },
  otpText: {
    color: "#fff",
    fontSize: moderateScale(16),
    textAlign: "center",
  },
  modalBackground: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.6)",
  },
  modalContainer: {
    backgroundColor: "#FFF",
    padding: moderateScale(20),
    borderRadius: 15,
    width: width * 0.8,
    alignItems: "center",
  },
  modalText: {
    fontSize: moderateScale(16),
    textAlign: "center",
    marginBottom: moderateScale(15),
  },
  closeButton: {
    backgroundColor: "#FF5252",
    color: "#fff",
    paddingVertical: moderateScale(10),
    paddingHorizontal: moderateScale(20),
    borderRadius: 25,
    fontWeight: "600",
    textAlign: "center",
  },
});

export default CreateAccount;
