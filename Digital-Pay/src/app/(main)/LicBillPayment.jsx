import { useEffect, useRef, useState } from "react";
import {
  BackHandler,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  KeyboardAvoidingView,
  Platform,
  Modal,
  Dimensions,
  ActivityIndicator,
} from "react-native";

import DropDownPicker from "react-native-dropdown-picker";
import DateTimePicker from "@react-native-community/datetimepicker";
import ViewShot from "react-native-view-shot";
import * as Sharing from "expo-sharing";
import * as MediaLibrary from "expo-media-library";

import { router } from "expo-router";

import {
  licBillOperator,
  fetchLicBillDetails,
  handleSubmitLicBill,
} from "../services/LoginServices";

// import { moderateScale } from "react-native-size-matters";
import { LinearGradient } from "expo-linear-gradient";

const { height, width } = Dimensions.get("window");

const LicBillPayment = () => {
  const [loading, setLoading] = useState(false);
  const [licProviders, setLicProviders] = useState([]);
  const [open, setOpen] = useState(false);
  const [providerId, setProviderId] = useState(null);
  const [policyNumber, setPolicyNumber] = useState("");
  const [email, setEmail] = useState("");
  // dob will be either a Date (mobile) or a string (web input)
  const [dob, setDob] = useState("");
  const [datePickerVisible, setDatePickerVisible] = useState(false);

  const [billDetails, setBillDetails] = useState(null);
  const [errorModal, setErrorModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [successModal, setSuccessModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [submitLoader, setSubmitLoader] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(false);
  const [refId, setRefId] = useState("");

  const viewShotRef = useRef();
  const [permissionResponse, requestPermission] = MediaLibrary.usePermissions();

  const fetchOperators = async () => {
    setLoading(true);
    try {
      const response = await licBillOperator();
      const providers = response.data.data
        .filter((p) => p.category === "Insurance")
        .map((p) => ({ label: p.name, value: p.id }));
      setLicProviders(providers);
    } catch (e) {
      console.log("Error fetching operators", e);
      setErrorMessage("Failed to load providers");
      setErrorModal(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOperators();
    const back = BackHandler.addEventListener("hardwareBackPress", () => {
      router.back();
      return true;
    });
    return () => back.remove();
  }, []);

  const parseWebDateToISO = (text) => {
    // Accept dd-mm-yyyy or yyyy-mm-dd
    if (!text) return "";
    const trimmed = text.trim();
    // if already ISO-like
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
    // dd-mm-yyyy -> convert
    const m = /^(\d{2})[-\/](\d{2})[-\/](\d{4})$/.exec(trimmed);
    if (m) {
      const iso = `${m[3]}-${m[2]}-${m[1]}`; // yyyy-mm-dd
      return iso;
    }
    // fallback: try Date parse
    const parsed = new Date(trimmed);
    if (!isNaN(parsed)) return parsed.toISOString().split("T")[0];
    return ""; // invalid
  };

  const submitData = async () => {
    const dobForPayload =
      dob instanceof Date
        ? dob.toISOString().split("T")[0]
        : parseWebDateToISO(dob);

    if (
      !providerId ||
      !policyNumber.trim() ||
      !email.trim() ||
      !dobForPayload
    ) {
      setErrorMessage("Please fill in all fields correctly.");
      setErrorModal(true);
      return;
    }

    try {
      setFetchLoading(true);
      const payload = {
        mode: "online",
        canumber: policyNumber,
        ad1: email,
        ad2: dobForPayload,
      };

      const response = await fetchLicBillDetails(payload);

      if (response?.data?.status) {
        setBillDetails({
          customerName: response.data.name,
          dueDate: response.data.duedate,
          billAmount: response.data.amount,
          cellNumber: response.data.bill_fetch.cellNumber,
        });
        setShowModal(true);
      } else {
        setErrorMessage(response?.data?.message || "Failed to fetch bill.");
        setErrorModal(true);
      }
    } catch (e) {
      console.log(e);
      setErrorMessage(e.message || "Something went wrong");
      setErrorModal(true);
    } finally {
      setFetchLoading(false);
    }
  };

  const getCurrentDate = () => {
    const d = new Date();
    return (
      `${String(d.getDate()).padStart(2, "0")}-` +
      `${String(d.getMonth() + 1).padStart(2, "0")}-` +
      `${d.getFullYear()} ` +
      `${String(d.getHours()).padStart(2, "0")}:` +
      `${String(d.getMinutes()).padStart(2, "0")}:` +
      `${String(d.getSeconds()).padStart(2, "0")}`
    );
  };

  const handlePayBill = async () => {
    if (!billDetails) {
      setErrorMessage("Fetch bill first");
      setErrorModal(true);
      return;
    }

    setSubmitLoader(true);
    try {
      const dobForPayload =
        dob instanceof Date
          ? dob.toISOString().split("T")[0]
          : parseWebDateToISO(dob);

      const payload = {
        BillType: "Insurance",
        operator: providerId,
        canumber: policyNumber,
        mode: "online",
        amount: billDetails.billAmount,
        ad1: email,
        ad2: dobForPayload,
        latitude: 27.2232,
        longitude: 78.26535,
        bill_fetch: {
          billNumber: "LICI2122000037468013",
          billAmount: billDetails.billAmount,
          billnetamount: billDetails.billAmount,
          billdate: getCurrentDate(),
          cellNumber: billDetails.cellNumber,
          dueFrom: billDetails.dueDate,
          dueTo: billDetails.dueDate,
        },
      };

      const response = await handleSubmitLicBill(payload);

      if (response?.data?.status) {
        setSuccessMessage("Your payment has been processed successfully.");
        setRefId(response.data.ackno || "");
        setSuccessModal(true);
        setShowModal(false);
      } else {
        setErrorMessage(response?.data?.message || "Payment failed.");
        setErrorModal(true);
      }
    } catch (e) {
      console.log(e);
      setErrorMessage(e.message || "Something went wrong");
      setErrorModal(true);
    } finally {
      setSubmitLoader(false);
    }
  };

  const showDatePicker = () => setDatePickerVisible(true);

  const onChange = (event, selectedDate) => {
    setDatePickerVisible(false);
    if (selectedDate) setDob(selectedDate);
  };

  const handleErrorModal = () => {
    setErrorModal(false);
  };

  return (
    <LinearGradient colors={["#00C853", "#1E88E5"]} style={{ flex: 1 }}>
      <KeyboardAvoidingView style={{ flex: 1 }}>
        <View style={styles.mainContainer}>
          <Text style={styles.title}>Pay Your LIC Bill</Text>

          {loading ? (
            <ActivityIndicator size="large" color="#000" />
          ) : (
            <>
              <Text style={styles.label}>Insurance Provider</Text>
              <DropDownPicker
                open={open}
                value={providerId}
                items={licProviders}
                setOpen={setOpen}
                setValue={setProviderId}
                setItems={setLicProviders}
                placeholder="Select Provider"
                style={styles.dropdown}
                dropDownContainerStyle={styles.dropdownContainer}
              />

              <Text style={styles.label}>Policy Number</Text>
              <TextInput
                style={styles.textInput}
                value={policyNumber}
                onChangeText={setPolicyNumber}
                placeholder="Enter Policy Number"
                keyboardType="numeric"
              />

              <Text style={styles.label}>Email</Text>
              <TextInput
                style={styles.textInput}
                value={email}
                onChangeText={setEmail}
                placeholder="Enter Email"
                keyboardType="email-address"
                autoCapitalize="none"
              />

              <Text style={styles.label}>Date of Birth</Text>

              {Platform.OS === "web" ? (
                // Web: simple text input for date (dd-mm-yyyy or yyyy-mm-dd)
                <TextInput
                  style={styles.textInput}
                  placeholder="dd-mm-yyyy or yyyy-mm-dd"
                  value={
                    typeof dob === "string"
                      ? dob
                      : dob instanceof Date
                      ? dob.toISOString().split("T")[0]
                      : ""
                  }
                  onChangeText={(t) => setDob(t)}
                />
              ) : (
                <>
                  <TouchableOpacity
                    onPress={showDatePicker}
                    style={styles.dateButton}
                  >
                    <Text style={styles.dateText}>
                      {dob instanceof Date
                        ? dob.toLocaleDateString("en-GB")
                        : dob
                        ? dob
                        : "dd-mm-yyyy"}
                    </Text>
                  </TouchableOpacity>

                  {datePickerVisible && (
                    <DateTimePicker
                      value={dob instanceof Date ? dob : new Date()}
                      mode="date"
                      display="default"
                      onChange={onChange}
                    />
                  )}
                </>
              )}

              {fetchLoading ? (
                <ActivityIndicator color="#000" size="large" />
              ) : (
                <TouchableOpacity
                  style={styles.buttonContainer}
                  onPress={submitData}
                >
                  <Text style={styles.buttonText}>Fetch Bill</Text>
                </TouchableOpacity>
              )}
            </>
          )}

          {/* Error Modal */}
          <Modal transparent visible={errorModal}>
            <View style={styles.modalBackground}>
              <View style={styles.modalContainer}>
                <Text>{errorMessage}</Text>
                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={handleErrorModal}
                >
                  <Text style={{ color: "#fff" }}>OK</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>

          {/* Bill Details Modal */}
          <Modal transparent visible={showModal}>
            <View style={styles.modalBackground}>
              <View style={styles.modalContainer}>
                <Text style={styles.modalTitle}>LIC Bill Details</Text>
                <Text>Consumer Name: {billDetails?.customerName}</Text>
                <Text>Due Date: {billDetails?.dueDate}</Text>
                <Text>Bill Amount: {billDetails?.billAmount}</Text>

                {submitLoader ? (
                  <ActivityIndicator size="large" />
                ) : (
                  <>
                    <TouchableOpacity
                      style={styles.proceedButton}
                      onPress={handlePayBill}
                    >
                      <Text style={{ color: "#fff" }}>Proceed to Pay</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.closeButton}
                      onPress={() => setShowModal(false)}
                    >
                      <Text style={{ color: "#fff" }}>Cancel</Text>
                    </TouchableOpacity>
                  </>
                )}
              </View>
            </View>
          </Modal>

          {/* Success Modal / Share */}
          <Modal transparent visible={successModal}>
            <View style={styles.modalBackgroundShare}>
              <ViewShot
                ref={viewShotRef}
                options={{ format: "png", quality: 1 }}
              >
                <View style={styles.modalContainerShare}>
                  <View
                    style={{
                      backgroundColor: "#4CAF50",
                      padding: 10,
                      borderRadius: 8,
                    }}
                  >
                    <Text style={styles.successText}>{successMessage}</Text>
                  </View>

                  <Text style={styles.detailText}>
                    Bill Amount: {billDetails?.billAmount} INR
                  </Text>
                  <Text style={styles.detailText}>Reference ID: {refId}</Text>
                  <Text style={styles.footer}>Digital Pay App</Text>
                </View>
              </ViewShot>

              <View style={styles.shareRow}>
                <TouchableOpacity
                  style={[styles.proceedButton, { backgroundColor: "#25D366" }]}
                  onPress={async () => {
                    const uri = await viewShotRef.current.capture();
                    if (!permissionResponse?.granted) await requestPermission();
                    const asset = await MediaLibrary.createAssetAsync(uri);
                    await Sharing.shareAsync(asset.uri);
                  }}
                >
                  <Text style={{ color: "#fff" }}>Share</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.proceedButton, { backgroundColor: "#1E88E5" }]}
                  onPress={() => setSuccessModal(false)}
                >
                  <Text style={{ color: "#fff" }}>Close</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>
        </View>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    padding: 20,
    backgroundColor: "#F6F4F0",
    borderRadius: 10,
    margin: 10,
    gap: 10,
  },
  title: { fontSize: 22, fontWeight: "bold", textAlign: "center" },
  label: { marginTop: 10 },
  dropdown: { borderColor: "#ccc", borderRadius: 8, height: 50 },
  dropdownContainer: { borderColor: "#ccc" },
  textInput: {
    borderWidth: 1,
    borderColor: "#000",
    padding: 10,
    borderRadius: 8,
    backgroundColor: "#fff",
  },
  datePickerContainer: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    borderRadius: 8,
  },
  dateButton: {
    borderWidth: 1,
    borderColor: "#000",
    padding: 12,
    borderRadius: 8,
    backgroundColor: "#fff",
  },
  dateText: { fontSize: 16 },
  buttonContainer: {
    backgroundColor: "#000",
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 15,
  },
  buttonText: { color: "#fff", fontWeight: "bold" },
  modalBackground: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalBackgroundShare: {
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
  modalContainerShare: {
    width: width * 0.8,
    height: height * 0.55,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  modalTitle: { fontSize: 20, fontWeight: "bold", marginBottom: 15 },
  closeButton: {
    backgroundColor: "#FF6347",
    padding: 10,
    borderRadius: 10,
    marginTop: 20,
  },
  proceedButton: {
    backgroundColor: "green",
    padding: 10,
    borderRadius: 10,
    marginTop: 20,
    paddingHorizontal: 25,
  },
  successText: {
    color: "#fff",
    fontWeight: "bold",
    textAlign: "center",
    fontSize: 18,
  },
  detailText: { marginTop: 15, fontSize: 16 },
  footer: { marginTop: 30, fontStyle: "italic", color: "#999", fontSize: 18 },
  shareRow: { flexDirection: "row", gap: 15, marginTop: 20 },
});

export default LicBillPayment;
