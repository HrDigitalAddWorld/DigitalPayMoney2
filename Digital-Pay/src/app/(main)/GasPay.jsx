import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  BackHandler,
  ActivityIndicator,
  Modal,
  Alert,
  Dimensions,
} from "react-native";
import DropDownPicker from "react-native-dropdown-picker";
import {
  gasBillApi,
  getbillDetails,
  handleSubmitBill,
} from "../services/LoginServices";
import { router } from "expo-router";
import { moderateScale } from "react-native-size-matters";
import { LinearGradient } from "expo-linear-gradient";
import ViewShot from "react-native-view-shot";
import * as Sharing from "expo-sharing";
import * as MediaLibrary from "expo-media-library";
import LottieView from "lottie-react-native";

const { width, height } = Dimensions.get("window");

const GasPay = () => {
  const [lpgProviders, setLpgProviders] = useState([]);
  const [providerId, setProviderId] = useState(null);
  const [billId, setBillId] = useState("");
  const [billDetails, setBillDetails] = useState(null);
  const [loading, setLoading] = useState(false);

  const [open, setOpen] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [successModalShow, setSuccessModalShow] = useState(false);
  const [errorModal, setErrorModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [fetchLoading, setFetchLoading] = useState(false);
  const [billLoading, setBillLoading] = useState(false);
  const [refId, setRefId] = useState("");

  const viewShotRef = useRef();
  const [permissionResponse, requestPermission] = MediaLibrary.usePermissions();

  // 🔹 Fetch bill details
  const fetchBillDetails = async () => {
    if (!providerId || !billId.trim()) {
      Alert.alert(
        "Error",
        "Please select a provider and enter a valid bill ID."
      );
      return;
    }

    const data = {
      operatorId: providerId,
      canumber: billId,
      mode: "online",
      ad1: "pass value according to operator",
    };

    setLoading(true);
    try {
      const response = await getbillDetails(data);
      if (response?.data?.status) {
        setBillDetails({
          consumerName: response.data.name,
          dueDate: response.data.duedate,
          billAmount: response.data.amount,
        });
        setShowModal(true);
      } else {
        Alert.alert("Failed", "Unable to fetch bill details.");
      }
    } catch (err) {
      console.error("Bill Fetch Error:", err); // Console me pura error print hoga
      Alert.alert("Error", "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Pay bill
  const handlePayBill = async () => {
    if (!billDetails) {
      Alert.alert("Error", "Please fetch the bill details before payment.");
      return;
    }
    setBillLoading(true);
    setShowModal(false);

    try {
      const data = {
        BillType: "Gas",
        operator: providerId,
        canumber: billId,
        amount: billDetails.billAmount,
        referenceid: "20018575947",
        latitude: "27.2232",
        longitude: "78.26535",
        mode: "online",
        bill_fetch: {
          billAmount: billDetails.billAmount,
          billnetamount: billDetails.billAmount,
          billdate: "01Jan1990",
          dueDate: billDetails.dueDate,
          cellNumber: "102277100",
          userName: billDetails.consumerName,
        },
      };

      const response = await handleSubmitBill(data);

      if (response?.status === "SUCCESS" && response?.data?.status) {
        setRefId(response.data.refid);
        setSuccessModalShow(true);
        setSuccessMessage(response.message);
      } else {
        Alert.alert("Payment Failed", "Please try again.");
      }
    } catch (e) {
      setErrorMessage(e?.response?.data?.message || "Payment Failed");
      setErrorModal(true);
    } finally {
      setLoading(false);
      setBillLoading(false);
    }
  };

  // 🔹 Fetch operators
  const fetchOperators = async () => {
    try {
      setFetchLoading(true);
      const response = await gasBillApi();

      if (!response) {
        Alert.alert("Error", "Network error.");
        return;
      }

      const filteredProviders = response.data.data.filter(
        (provider) => provider.category === "Gas"
      );

      setLpgProviders(
        filteredProviders.map((provider) => ({
          label: provider.name,
          value: provider.id,
        }))
      );
    } catch (error) {
      console.error("Error fetching operators:", error);
    } finally {
      setFetchLoading(false);
    }
  };

  // 🔹 Handle back button
  useEffect(() => {
    fetchOperators();

    const backAction = () => {
      router.push("/(main)");
      return true;
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );

    return () => backHandler.remove();
  }, []);

  // 🔹 Cancel buttons
  const handleCancleButton = () => {
    setShowModal(false);
    setLoading(false);
  };
  const handleErrorModal = () => setErrorModal(false);

  return loading ? (
    <View style={styles.loaderContainer}>
      <LottieView
        source={require("@/src/assets/files/waitingLoader.json")}
        autoPlay
        loop
        style={{ width: 300, height: 300 }}
      />
    </View>
  ) : (
    <LinearGradient
      colors={["#00C853", "#1E88E5"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ flex: 1 }}
    >
      <View style={styles.container}>
        {/* --- Bill Input Section --- */}
        <View style={styles.mainContainer}>
          <Text style={[styles.title, { textAlign: "center" }]}>
            Your Gas Bill
          </Text>

          {fetchLoading ? (
            <View style={styles.center}>
              <ActivityIndicator size="large" color="#0000ff" />
            </View>
          ) : (
            <View style={styles.midContainer}>
              <Text style={styles.title}>Gas Service Provider:</Text>
              <View style={{ gap: moderateScale(30) }}>
                {/* --- Provider Dropdown --- */}
                <DropDownPicker
                  open={open}
                  value={providerId}
                  items={lpgProviders}
                  setOpen={setOpen}
                  setValue={(callback) => setProviderId(callback())}
                  setItems={setLpgProviders}
                  placeholder="Select Provider"
                  style={styles.dropdown}
                  dropDownContainerStyle={styles.dropdownContainer}
                  textStyle={{ fontSize: 18, color: "#000" }}
                  placeholderStyle={{ fontSize: 18, color: "#000" }}
                />

                {/* --- Bill ID --- */}
                <View>
                  <Text style={styles.title}>Bill ID:</Text>
                  <TextInput
                    style={[
                      styles.textInputStyle,
                      { color: "#000", fontSize: 20 },
                    ]}
                    value={billId}
                    onChangeText={(text) => setBillId(text)}
                    placeholder="Enter Bill ID"
                  />
                </View>

                {/* --- Fetch Bill Button --- */}
                <View>
                  {billLoading ? (
                    <View style={styles.center}>
                      <ActivityIndicator size="large" color="#0000ff" />
                    </View>
                  ) : (
                    <TouchableOpacity
                      style={styles.buttonContainer}
                      onPress={fetchBillDetails}
                    >
                      <Text style={{ color: "#fff" }}>Fetch bill</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            </View>
          )}
        </View>

        {/* --- Bill Details Modal --- */}
        <Modal
          animationType="slide"
          transparent
          visible={showModal}
          onRequestClose={() => setShowModal(false)}
        >
          <View style={styles.modalBackground}>
            <View style={styles.modalContainer}>
              {billDetails && (
                <View>
                  <Text style={styles.modalTitle}>Gas Bill Detail</Text>
                  <Text>Consumer Name : {billDetails.consumerName}</Text>
                  <Text>Due Date : {billDetails.dueDate}</Text>
                  <Text>Bill Amount : {billDetails.billAmount}</Text>
                </View>
              )}

              <TouchableOpacity
                style={styles.proceedButton}
                onPress={handlePayBill}
              >
                <Text style={{ color: "#fff" }}>
                  {billLoading ? "Processing..." : "Proceed to Pay"}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={handleCancleButton}
              >
                <Text style={{ color: "#fff" }}>Cancel Payment</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* --- Error Modal --- */}
        <Modal
          animationType="slide"
          transparent
          visible={errorModal}
          onRequestClose={handleErrorModal}
        >
          <View style={styles.modalBackground}>
            <View style={styles.modalContainer}>
              <Text>{errorMessage}</Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={handleErrorModal}
              >
                <Text style={{ color: "#fff" }}>Close</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* --- Success Modal --- */}
        <Modal
          animationType="fade"
          transparent
          visible={successModalShow}
          onRequestClose={() => setSuccessModalShow(false)}
        >
          {billDetails && (
            <View style={styles.modalBackgroundShare}>
              <ViewShot
                ref={viewShotRef}
                options={{ format: "png", quality: 1 }}
              >
                <View style={styles.modalContainerShare}>
                  <View style={styles.successHeader}>
                    <Text style={styles.successText}>{successMessage}</Text>
                  </View>

                  <View style={{ marginBottom: moderateScale(40) }}>
                    <Text style={styles.modalTitle}>Gas Bill Detail</Text>
                    <Text style={styles.detailText}>
                      <Text style={styles.bold}>Consumer Name :</Text>{" "}
                      {billDetails.consumerName}
                    </Text>
                    <Text style={styles.detailText}>
                      <Text style={styles.bold}>Due Date :</Text>{" "}
                      {billDetails.dueDate}
                    </Text>
                    <Text style={styles.detailText}>
                      <Text style={styles.bold}>Bill Amount :</Text>{" "}
                      {billDetails.billAmount} INR
                    </Text>
                    <Text style={styles.detailText}>
                      <Text style={styles.bold}>Reference ID :</Text> {refId}
                    </Text>
                  </View>

                  <Text style={styles.footer}>Digital Pay App</Text>
                </View>
              </ViewShot>

              <View style={styles.shareButtons}>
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
                  onPress={() => setSuccessModalShow(false)}
                >
                  <Text style={{ color: "#fff" }}>Close</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </Modal>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: "center" },
  mainContainer: {
    padding: 20,
    backgroundColor: "#F6F4F0",
    borderRadius: 10,
    elevation: 5,
    gap: 10,
    height: height * 0.9,
  },
  title: { fontSize: 20, fontWeight: "bold", marginBottom: 15 },
  midContainer: { marginTop: 10 },
  textInputStyle: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    backgroundColor: "#F6F4F0",
    height: 60,
    paddingHorizontal: 10,
  },
  dropdown: { borderColor: "#ccc", borderRadius: 8, marginBottom: 15 },
  dropdownContainer: { borderColor: "#ccc", backgroundColor: "#fff" },
  buttonContainer: {
    backgroundColor: "#000",
    alignItems: "center",
    padding: 10,
    borderRadius: 10,
    zIndex: 1,
  },
  modalBackground: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalContainer: {
    backgroundColor: "#FFF",
    padding: 20,
    borderRadius: 10,
    width: width * 0.8,
    alignItems: "center",
  },
  modalBackgroundShare: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalContainerShare: {
    borderRadius: 10,
    width: width * 0.8,
    height: height * 0.7,
    backgroundColor: "#fff",
    alignItems: "center",
    padding: 20,
  },
  detailText: { fontSize: 14, marginVertical: 4 },
  bold: { fontWeight: "bold" },
  footer: {
    textAlign: "center",
    fontStyle: "italic",
    marginTop: 10,
    color: "#999",
    fontWeight: "500",
    fontSize: moderateScale(20),
  },
  proceedButton: {
    backgroundColor: "green",
    padding: 10,
    borderRadius: 10,
    marginTop: 20,
  },
  closeButton: {
    backgroundColor: "#FF6347",
    padding: 10,
    borderRadius: 10,
    marginTop: 20,
  },
  loaderContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  successHeader: {
    backgroundColor: "#4CAF50",
    borderRadius: 8,
    paddingVertical: 10,
    marginBottom: 20,
  },
  successText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 18,
    textAlign: "center",
    padding: moderateScale(10),
  },
  shareButtons: {
    marginTop: 20,
    flexDirection: "row",
    gap: 15,
    justifyContent: "center",
  },
});

export default GasPay;
