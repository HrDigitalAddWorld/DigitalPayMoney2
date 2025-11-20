import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  BackHandler,
  Modal,
  ActivityIndicator,
  Alert,
  Dimensions,
} from "react-native";

import DropDownPicker from "react-native-dropdown-picker";
// import { moderateScale } from "react-native-size-matters";
import {
  electricityApi,
  getbillDetails,
  handleSubmitBill,
} from "../services/LoginServices";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import LottieView from "lottie-react-native";
import ViewShot from "react-native-view-shot";
import * as Sharing from "expo-sharing";
import * as MediaLibrary from "expo-media-library";

const { width, height } = Dimensions.get("window");

const Electricity = () => {
  const [electricityProviders, setElectricityProviders] = useState([]);
  const [consumerNumber, setConsumerNumber] = useState("");
  const [providerId, setProviderId] = useState("");
  const [billDetails, setBillDetails] = useState({});
  const [loading, setLoading] = useState(false);
  const [fetchLoader, setFetchLoader] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [successModalShow, setsuccessModalShow] = useState(false);
  const [processLoader, setProcessLoader] = useState(false);
  const [open, setOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [errorModal, setErrorModal] = useState(false);
  const [refId, setRefId] = useState("");
  const viewShotRef = useRef();
  const [permissionResponse, requestPermission] = MediaLibrary.usePermissions();

  const fetchBillDetails = async () => {
    if (!providerId || !consumerNumber.trim()) {
      Alert.alert("Please select a provider and enter a valid consumer number");
      return;
    }
    try {
      setFetchLoader(true);
      const data = {
        operatorId: providerId,
        canumber: consumerNumber,
        mode: "online",
        ad1: "pass value according to operator",
      };
      const response = await getbillDetails(data);
      if (response?.data?.status) {
        setBillDetails({
          consumerName: response.data.name,
          dueDate: response.data.duedate,
          billAmount: response.data.amount,
          consumerNumber: consumerNumber,
        });
        setShowModal(true);
      } else {
        alert("Fetch Failed");
      }
    } catch (e) {
      setErrorMessage(e.message);
      setErrorModal(true);
    } finally {
      setFetchLoader(false);
    }
  };

  useEffect(() => {
    (async () => {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Permission required",
          "Please grant media permissions to use share functionality."
        );
      }
    })();
  }, []);

  const handlePayBill = async () => {
    if (!billDetails?.billAmount) {
      alert("Please fetch the bill details before proceeding to payment.");
      return;
    }
    setShowModal(false);

    try {
      setProcessLoader(true);
      const data = {
        BillType: "Electricity",
        operator: providerId,
        canumber: consumerNumber,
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
        setRefId(response.data.ackno || "default-id");
        setSuccessMessage(response.message);
        setsuccessModalShow(true);
      }
    } catch (e) {
      setErrorMessage(e.message);
      setErrorModal(true);
    } finally {
      setProcessLoader(false);
    }
  };

  const fetchOperators = async () => {
    setLoading(true);
    try {
      const response = await electricityApi();
      if (!response) {
        alert("Network Error");
        return;
      }
      const filteredProviders = response.data.data.filter(
        (provider) => provider.category === "Electricity"
      );

      setElectricityProviders(
        filteredProviders.map((provider) => ({
          label: provider.name,
          value: provider.id,
        }))
      );
    } catch (error) {
      setErrorMessage("Error fetching operators: " + error.message);
      setErrorModal(true);
    } finally {
      setLoading(false);
    }
  };

  const handleErrorModal = () => {
    setErrorModal(false);
  };

  useEffect(() => {
    fetchOperators();
  }, []);

  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        router.back();
        return true;
      }
    );
    return () => backHandler.remove();
  }, []);

  const toggleModal = () => {
    setShowModal(!showModal);
    setProcessLoader(false);
  };

  return processLoader ? (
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
        <View style={styles.mainContainer}>
          <Text style={[styles.title, { textAlign: "center" }]}>
            Pay Your Electricity Bill
          </Text>
          {loading ? (
            <ActivityIndicator size="large" color="#0000ff" />
          ) : (
            <View style={styles.midContainer}>
              <Text style={styles.title}>Electricity Service Provider:</Text>
              <DropDownPicker
                open={open}
                value={providerId}
                items={electricityProviders}
                setOpen={setOpen}
                setValue={(callback) =>
                  setProviderId(callback(providerId))
                }
                setItems={setElectricityProviders}
                placeholder="Select Provider"
                style={styles.dropdown}
                dropDownContainerStyle={styles.dropdownContainer}
                textStyle={{ fontSize: 18, color: "#000" }}
                placeholderStyle={{ fontSize: 18, color: "#000" }}
              />

              <Text style={styles.title}>Consumer Number: </Text>
              <TextInput
                style={[styles.textInputStyle, { color: "#000", fontSize: 20 }]}
                value={consumerNumber}
                onChangeText={setConsumerNumber}
                placeholder="Enter Consumer Number"
              />

              {fetchLoader ? (
                <ActivityIndicator size="large" color="#0000ff" />
              ) : (
                <TouchableOpacity
                  style={styles.buttonContainer}
                  onPress={fetchBillDetails}
                >
                  <Text style={{ color: "#fff" }}>Fetch bill</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>

        {/* Bill Details Modal */}
        <Modal animationType="slide" transparent={true} visible={showModal}>
          <View style={styles.modalBackground}>
            <View style={styles.modalContainer}>
              <Text style={styles.modalTitle}>Electricity Bill detail</Text>
              {billDetails && (
                <>
                  <Text>Consumer Number : {billDetails.consumerNumber}</Text>
                  <Text>Consumer Name : {billDetails.consumerName}</Text>
                  <Text>Bill Amount : {billDetails.billAmount}</Text>
                </>
              )}
              <TouchableOpacity
                style={styles.proceedButton}
                onPress={handlePayBill}
              >
                <Text style={{ color: "#fff" }}>Proceed to Pay</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={toggleModal}
              >
                <Text style={{ color: "#fff" }}>Cancel Payment</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* Error Modal */}
        <Modal animationType="slide" transparent={true} visible={errorModal}>
          <View style={styles.modalBackground}>
            <View style={styles.modalContainer}>
              <Text>{errorMessage}</Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={handleErrorModal}
              >
                <Text style={{ color: "#fff" }}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* Success Modal */}
        <Modal animationType="fade" transparent={true} visible={successModalShow}>
          {billDetails && (
            <View style={styles.modalBackgroundShare}>
              <ViewShot ref={viewShotRef} options={{ format: "png", quality: 1 }}>
                <View style={styles.modalContainerShare}>
                  <Text style={styles.modalTitle}>Payment Successful</Text>
                  <Text>Consumer Name: {billDetails.consumerName}</Text>
                  <Text>Bill Amount: ₹{billDetails.billAmount}</Text>
                  <Text>Reference ID: {refId}</Text>
                </View>
              </ViewShot>
              <View style={{ flexDirection: "row", gap: 15, marginTop: 20 }}>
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
                  onPress={() => setsuccessModalShow(false)}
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
  container: { flex: 1, padding: 20 },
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
    height: height * 0.4,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    elevation: 5,
    padding: 20,
  },
  proceedButton: {
    backgroundColor: "green",
    padding: 10,
    borderRadius: 10,
    marginTop: 20,
    alignItems: "center",
  },
  closeButton: {
    backgroundColor: "#FF6347",
    padding: 10,
    borderRadius: 10,
    marginTop: 20,
  },
  dropdown: {
    marginBottom: 15,
    backgroundColor: "#fff",
    borderColor: "#ccc",
    borderRadius: 8,
  },
  dropdownContainer: { borderColor: "#ccc", backgroundColor: "#fff" },
  buttonContainer: {
    backgroundColor: "#000",
    alignItems: "center",
    padding: 10,
    borderRadius: 10,
  },
  loaderContainer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 99,
  },
});

export default Electricity;
