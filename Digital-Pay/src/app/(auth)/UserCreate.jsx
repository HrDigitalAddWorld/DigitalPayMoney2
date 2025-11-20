import {
  View,
  Text,
  SafeAreaView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Modal,
  Dimensions,
  ActivityIndicator,
  ScrollView,
  Platform,
} from "react-native";

import React, { useState } from "react";
import { LinearGradient } from "expo-linear-gradient";
import { moderateScale } from "react-native-size-matters";
import DateTimePicker from "@react-native-community/datetimepicker";
import { userReg } from "../services/LoginServices";
import { useLocalSearchParams, useRouter } from "expo-router";

const { width, height } = Dimensions.get("window");

/* ------------------------- WEB DATE PICKER (NO ERROR) ------------------------- */
const WebDatePicker = ({ value, onChange }) => {
  return (
    <input
      type="date"
      value={value ? value.toISOString().split("T")[0] : ""}
      onChange={(e) => onChange(new Date(e.target.value))}
      style={{
        width: "100%",
        padding: 12,
        fontSize: 16,
        borderRadius: 5,
        border: "1px solid #ccc",
      }}
    />
  );
};

const UserCreate = () => {
  const [loading, setLoading] = useState(false);
  const [dob, setDob] = useState(null);
  const [datePickerVisible, setDatePickerVisible] = useState(false);

  const [successMessage, setSuccessMessage] = useState("");
  const [succssModal, setSuccssModal] = useState(false);

  const [errorModal, setErrorModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const router = useRouter();
  const { email } = useLocalSearchParams();

  const [formUser, setFormUser] = useState({
    email: email || "",
    name: "",
    phone: "",
    password: "",
    dob: "",
    address: "",
    refrel_code: "",
    kyc_verified: false,
  });

  const handleInputChange = (field, value) => {
    setFormUser((prev) => ({ ...prev, [field]: value }));
  };

  const onDOBChange = (event, selectedDate) => {
    if (selectedDate) {
      setDob(selectedDate);
      setFormUser((prev) => ({
        ...prev,
        dob: selectedDate.toISOString().split("T")[0],
      }));
    }
    setDatePickerVisible(false);
  };

  const sendNewUserData = async () => {
    if (
      !formUser.email ||
      !formUser.address ||
      !formUser.dob ||
      !formUser.name ||
      !formUser.password ||
      !formUser.phone
    ) {
      setErrorMessage("Please Fill All Fields");
      setErrorModal(true);
      return;
    }

    try {
      setLoading(true);
      const response = await userReg(formUser);
      console.log(response);

      if (response.data.status === "SUCCESS") {
        setSuccessMessage("Registration Successful!");
        setSuccssModal(true);
      }
    } catch (e) {
      console.log(e);
      setErrorMessage("Something went wrong. Try again.");
      setErrorModal(true);
    } finally {
      setLoading(false);
    }
  };

  const navigateToHome = () => {
    setSuccssModal(false);
    router.push("/(auth)/Login");
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <LinearGradient
        colors={["#00C853", "#1E88E5"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ flex: 1 }}
      >
        <View style={styles.mainContainer}>
          <ScrollView>
            <Text style={styles.title}>Register</Text>

            {/* ----------------------------- Name ----------------------------- */}
            <View>
              <Text>Name</Text>
              <TextInput
                style={styles.input}
                placeholder="NAME"
                value={formUser.name}
                onChangeText={(text) => handleInputChange("name", text)}
              />
            </View>

            {/* ----------------------------- Phone ----------------------------- */}
            <View>
              <Text>Phone</Text>
              <TextInput
                style={styles.input}
                placeholder="PHONE"
                value={formUser.phone}
                onChangeText={(text) => handleInputChange("phone", text)}
              />
            </View>

            {/* ----------------------------- Password ----------------------------- */}
            <View>
              <Text>Password</Text>
              <TextInput
                style={styles.input}
                placeholder="PASSWORD"
                secureTextEntry
                value={formUser.password}
                onChangeText={(text) => handleInputChange("password", text)}
              />
            </View>

            {/* ----------------------------- DOB ----------------------------- */}
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Date of Birth</Text>

              {Platform.OS === "web" ? (
                <WebDatePicker
                  value={dob}
                  onChange={(date) => {
                    setDob(date);
                    setFormUser((prev) => ({
                      ...prev,
                      dob: date.toISOString().split("T")[0],
                    }));
                  }}
                />
              ) : (
                <>
                  <TouchableOpacity
                    onPress={() => setDatePickerVisible(true)}
                    style={styles.dateButton}
                  >
                    <Text style={styles.dateText}>
                      {dob ? dob.toLocaleDateString("en-GB") : "dd--mm--yyyy"}
                    </Text>
                  </TouchableOpacity>

                  {datePickerVisible && (
                    <DateTimePicker
                      value={dob ? new Date(dob) : new Date()}
                      mode="date"
                      display="default"
                      onChange={onDOBChange}
                    />
                  )}
                </>
              )}
            </View>

            {/* ----------------------------- Address ----------------------------- */}
            <View>
              <Text>Address</Text>
              <TextInput
                style={styles.input}
                placeholder="ADDRESS"
                value={formUser.address}
                onChangeText={(text) => handleInputChange("address", text)}
              />
            </View>

            {/* ----------------------------- Referral Code ----------------------------- */}
            <View>
              <Text>Referral Code</Text>
              <TextInput
                style={styles.input}
                placeholder="Optional"
                value={formUser.refrel_code}
                onChangeText={(text) => handleInputChange("refrel_code", text)}
              />
            </View>

            {/* ----------------------------- Register Button ----------------------------- */}
            {loading ? (
              <ActivityIndicator size="large" color="#0000ff" />
            ) : (
              <TouchableOpacity
                style={styles.otpSendButton}
                onPress={sendNewUserData}
              >
                <Text style={styles.registerText}>Register</Text>
              </TouchableOpacity>
            )}

            {/* ----------------------------- Success Modal ----------------------------- */}
            <Modal transparent visible={succssModal} animationType="fade">
              <View style={styles.modalBackground}>
                <View style={styles.modalContainer}>
                  <Text>{successMessage}</Text>
                  <TouchableOpacity onPress={navigateToHome}>
                    <Text style={styles.successbutton}>OK</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </Modal>

            {/* ----------------------------- Error Modal ----------------------------- */}
            <Modal transparent visible={errorModal} animationType="fade">
              <View style={styles.modalBackground}>
                <View style={styles.modalContainer}>
                  <Text>{errorMessage}</Text>
                  <TouchableOpacity onPress={() => setErrorModal(false)}>
                    <Text style={styles.closeButton}>OK</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </Modal>
          </ScrollView>
        </View>
      </LinearGradient>
    </SafeAreaView>
  );
};

/* ---------------------------- STYLES ---------------------------- */
const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    paddingTop: 20,
    backgroundColor: "#fff",
    margin: 10,
    borderRadius: 10,
    paddingVertical: 40,
    paddingHorizontal: 10,
  },
  title: {
    fontSize: 22,
    textAlign: "center",
    fontWeight: "bold",
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 12,
    marginVertical: 10,
    borderRadius: 5,
  },
  otpSendButton: {
    backgroundColor: "blue",
    paddingVertical: 12,
    borderRadius: 25,
    alignItems: "center",
    marginTop: 10,
  },
  registerText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#fff",
  },
  inputContainer: {
    marginVertical: 10,
  },
  label: {
    fontSize: 16,
    marginBottom: 5,
    fontWeight: "bold",
  },
  dateButton: {
    width: "100%",
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 5,
    backgroundColor: "#f9f9f9",
    alignItems: "center",
  },
  dateText: {
    fontSize: 16,
    color: "#333",
  },
  modalBackground: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalContainer: {
    backgroundColor: "#FFF",
    padding: 20,
    borderRadius: 10,
    width: width * 0.8,
    alignItems: "center",
  },
  closeButton: {
    backgroundColor: "#FF6347",
    padding: 10,
    borderRadius: 10,
    marginTop: 20,
    color: "white",
  },
  successbutton: {
    backgroundColor: "#04d43c",
    padding: 10,
    borderRadius: 10,
    marginTop: 20,
    color: "white",
  },
});

export default UserCreate;
