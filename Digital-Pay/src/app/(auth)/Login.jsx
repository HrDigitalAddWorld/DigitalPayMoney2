import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Platform,
  ActivityIndicator,
  Dimensions,
  KeyboardAvoidingView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { jwtDecode } from "jwt-decode";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { moderateScale } from "react-native-size-matters";
import { loginServiceApi } from "@/src/app/services/LoginServices";
import { router } from "expo-router";

const { width } = Dimensions.get("window");

const Login = () => {
  const [password, setPassword] = useState("");
  const [emailORphone, setEmailORPhone] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const storage = Platform.OS === "web" ? global.localStorage : AsyncStorage;

  const handleSignIn = async () => {
    setError("");

    if (!emailORphone.trim()) {
      return setError("*Please Insert Your Phone Number");
    }
    if (!password.trim()) {
      return setError("*Please Insert Your Password");
    }

    setLoading(true);

    try {
      const formData = { emailORphone, password };
      const response = await loginServiceApi(formData);

      setLoading(false);

      if (response.status === 200) {
        const token = response.data.data.token;
        await storage.setItem("token", token);
        const decoded = jwtDecode(token);
        await storage.setItem("myData", JSON.stringify(decoded));

        router.push("/(main)/(tabs)");
      } else {
        setError("*Invalid login credentials");
      }
    } catch (e) {
      console.error("Login error:", e);
      setError("Phone Number or Password is Wrong");
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <LinearGradient
        colors={["#00C853", "#1E88E5"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ flex: 1 }}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={{ flex: 1 }}
        >
          <ScrollView contentContainerStyle={styles.scrollContainer}>
            <View style={styles.mainContainer}>
              {/* Logo */}
              <View style={styles.iconContainer}>
                <Image
                  style={styles.logoStyle}
                  source={require("@/src/assets/images/digitalplay.png")}
                />
              </View>

              {/* Login Form */}
              <View style={styles.loginContainer}>
                <Image
                  source={require("@/src/assets/images/userIcon.png")}
                  style={styles.userIcon}
                />
                <Text style={styles.title}>Login / Signup Account</Text>

                <TextInput
                  placeholder="Enter Your Number"
                  style={styles.inputContainer}
                  value={emailORphone}
                  onChangeText={setEmailORPhone}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />

                <TextInput
                  placeholder="Enter Your Password"
                  style={styles.inputContainer}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                />

                {error ? <Text style={styles.errorText}>{error}</Text> : null}

                {loading ? (
                  <ActivityIndicator size="large" color="#fff" />
                ) : (
                  <TouchableOpacity
                    style={styles.loginButton}
                    onPress={handleSignIn}
                  >
                    <Text style={styles.loginButtonText}>Login</Text>
                  </TouchableOpacity>
                )}

                <View style={styles.linksContainer}>
                  <TouchableOpacity
                    onPress={() => router.push("/(auth)/CreateAccount")}
                  >
                    <Text style={styles.signupText}>
                      Don&apos;t have an account?
                      <Text style={styles.signupLink}> Signup here</Text>
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => router.push("/(auth)/ForgetPassword")}
                  >
                    <Text style={styles.forgotText}>Forgot Your Password?</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Support Section */}
              <View style={styles.supportContainer}>
                <Text style={styles.supportText}>Support</Text>
                <View style={styles.supportItem}>
                  <Image
                    source={require("@/src/assets/images/chat_logo.png")}
                    style={styles.supportIcon}
                  />
                  <Text style={styles.supportLabel}>Help</Text>
                </View>
                <View style={styles.supportItem}>
                  <Image
                    source={require("@/src/assets/images/radio_button.png")}
                    style={styles.supportIcon}
                  />
                  <Text style={styles.supportLabel}>Privacy Policy</Text>
                </View>
              </View>

              {/* Bottom Branding */}
              <View style={styles.bottomContainer}>
                <Text style={styles.brandingText}>Digital Pay</Text>
                <View style={styles.brandingRow}>
                  <Text style={styles.brandingText}>True App</Text>
                  <Image
                    source={require("@/src/assets/images/love_logo.png")}
                    style={styles.loveIcon}
                    resizeMode="contain"
                  />
                </View>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </LinearGradient>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
  },
  mainContainer: {
    flex: 1,
    paddingTop: moderateScale(20),
    alignItems: "center",
  },
  iconContainer: {
    justifyContent: "center",
    alignItems: "center",
    flex: 1,
  },
  logoStyle: {
    width: moderateScale(80),
    height: moderateScale(80),
    resizeMode: "contain",
  },
  loginContainer: {
    borderRadius: 12,
    width: width * 0.95,
    alignSelf: "center",
    alignItems: "center",
    paddingVertical: moderateScale(25),
    marginTop: moderateScale(15),
    backgroundColor: "rgba(255,255,255,0.1)",
  },
  userIcon: {
    resizeMode: "contain",
    width: moderateScale(90),
    height: moderateScale(70),
    marginBottom: moderateScale(10),
  },
  title: {
    color: "#fff",
    fontSize: moderateScale(20),
    fontWeight: "700",
    textAlign: "center",
    marginVertical: moderateScale(7),
  },
  inputContainer: {
    width: width * 0.9,
    height: moderateScale(50),
    backgroundColor: "#EEF3F969",
    borderRadius: 10,
    paddingHorizontal: 12,
    marginTop: moderateScale(10),
    fontSize: moderateScale(16),
  },
  errorText: {
    color: "red",
    fontSize: moderateScale(14),
    marginTop: 5,
  },
  loginButton: {
    backgroundColor: "#2E5077",
    marginTop: moderateScale(12),
    borderRadius: 10,
    width: width * 0.9,
    paddingVertical: moderateScale(12),
    alignItems: "center",
  },
  loginButtonText: {
    color: "#fff",
    fontSize: moderateScale(18),
    fontWeight: "700",
  },
  linksContainer: {
    marginTop: moderateScale(15),
    alignItems: "center",
    gap: moderateScale(10),
  },
  signupText: {
    fontSize: moderateScale(16),
    color: "#fff",
  },
  signupLink: {
    color: "#FFD700",
    fontWeight: "700",
  },
  forgotText: {
    fontSize: moderateScale(16),
    color: "#FFD700",
    marginTop: moderateScale(5),
  },
  supportContainer: {
    width: width * 0.9,
    alignSelf: "flex-start",
    marginLeft: width * 0.05,
    paddingVertical: 15,
  },
  supportText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: moderateScale(16),
  },
  supportItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: moderateScale(10),
    marginVertical: 5,
  },
  supportLabel: {
    fontSize: moderateScale(14),
    fontWeight: "500",
    color: "#fff",
  },
  supportIcon: {
    width: moderateScale(15),
    height: moderateScale(15),
    resizeMode: "contain",
  },
  bottomContainer: {
    alignItems: "center",
    marginVertical: moderateScale(20),
  },
  brandingText: {
    color: "#fff",
    fontSize: moderateScale(24),
    fontWeight: "800",
  },
  brandingRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: moderateScale(5),
  },
  loveIcon: {
    width: moderateScale(30),
    height: moderateScale(30),
    marginLeft: 5,
  },
});

export default Login;
