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
  Dimensions,
} from "react-native";
import DropDownPicker from "react-native-dropdown-picker";
import { LinearGradient } from "expo-linear-gradient";
import LottieView from "lottie-react-native";
import {
  lpgGasProvider,
  getLpgBillDetails,
  handleLpgBill,
} from "../services/LoginServices";
import { router } from "expo-router";
// import { Dimensions } from "react-native";
import { moderateScale } from "react-native-size-matters";
import ViewShot from "react-native-view-shot";
import * as Sharing from "expo-sharing";
import * as MediaLibrary from "expo-media-library";

const { width, height } = Dimensions.get("window");

const GasPay = () => {
  const [gasProviders, setGasProviders] = useState([]);
  const [providerId, setProviderId] = useState(null);
  const [contactNumber, setContactNumber] = useState("");
  const [subscriberId, setSubscriberId] = useState(""); // ✅ ye add kiya
  const [billDetails, setBillDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [successModalShow, setSuccessModalShow] = useState(false);
  const [errorModal, setErrorModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [billLoading, setBillLoading] = useState(false);
  const [refId, setRefId] = useState("");

  const viewShotRef = useRef();
  const [permissionResponse, requestPermission] = MediaLibrary.usePermissions();

  const fetchBillDetails = async () => {
    if (!providerId || !contactNumber.trim()) {
      alert("Please select a provider and enter a valid bill ID.");
      return;
    }

    const data = {
      operatorId: providerId,
      canumber: contactNumber,
      mode: "online",
      referenceid: "123456",
      latitude: "28.65521",
      longitude: "77.14343",
      ad1: "1",
      ad2: "8",
      ad3: "170",
      ad4: "41013435",
    };

    setLoading(true);
    setBillLoading(true);
    const response = await getLpgBillDetails(data);
    console.log(response.data);
    if (response?.data?.status) {
      setBillDetails({
        consumerName: response.data.name,
        billAmount: response.data.amount,
      });
      setShowModal(true);
      setLoading(false);
      setBillLoading(false);
    } else {
      alert("Fetch Failed");
      setBillLoading(false);
    }
  };

  const handlePayBill = async () => {
    if (!billDetails) {
      alert("Please fetch the bill details before proceeding to payment.");
      return;
    }
    setLoading(true);
    setShowModal(false);
    setBillLoading(false);
    try {
      const data = {
        BillType: "LPG Gas",
        canumber: contactNumber,
        operator: providerId,
        amount: billDetails.billAmount,
        ad1: 22,
        ad2: 458,
        ad3: 16336200,
        referenceid: "20220114",
      };

      const response = await handleLpgBill(data);
      console.log(response);
      if (response?.status === "SUCCESS" && response?.data?.status) {
        setRefId(response.data.ackno);
        setSuccessModalShow(true);
        setSuccessMessage(response.message);
        setLoading(false);
      }
    } catch (e) {
      setErrorMessage(e.response.data.message);
      setErrorModal(true);
      console.log(e.response.data.message);
      setLoading(false);
    }
  };

  const fetchOperators = async () => {
    setFetchLoading(true);
    try {
      const response = await lpgGasProvider();

      if (!response) {
        alert("Network Error");
        return;
      }
      const filteredProviders = response.data.data.filter(
        (provider) => provider.category === "Gas"
      );

      setGasProviders(
        filteredProviders.map((provider) => ({
          label: provider.name,
          value: provider.id,
        }))
      );
      setFetchLoading(false);
    } catch (error) {
      console.error("Error fetching operators:", error);
    }
  };
  useEffect(() => {
    fetchOperators();
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        setSubscriberId("");
        router.back();
        return true;
      }
    );
    return () => {
      backHandler.remove();
    };
  }, []);

  useEffect(() => {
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

  const handleCancleButton = () => {
    setShowModal(false);
    setLoading(false);
  };
  const handleErrorModal = () => {
    setErrorModal(false);
  };

  const toggleModal = () => {
    setShowModal(!showModal);
  };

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
        <View style={styles.mainContainer}>
          <Text style={[styles.title, { textAlign: "center" }]}>
            Your Gas Bill
          </Text>
          {fetchLoading ? (
            <View
              style={{
                flex: 1,
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <ActivityIndicator size="large" color="#0000ff" />
            </View>
          ) : (
            <View style={styles.midContainer}>
              <Text style={styles.title}>Gas Service Provider:</Text>
              <View style={{ gap: moderateScale(30) }}>
                {/* Gas Provider Dropdown */}
                <View style={{ zIndex: 2000, elevation: 2000 }}>
                  <DropDownPicker
                    open={open}
                    value={providerId}
                    items={gasProviders}
                    setOpen={setOpen}
                    setValue={setProviderId}
                    setItems={setGasProviders}
                    placeholder="Select Provider"
                    style={styles.dropdown}
                    dropDownContainerStyle={styles.dropdownContainer}
                    textStyle={{
                      fontSize: 18,
                      color: "#000",
                    }}
                    placeholderStyle={{
                      fontSize: 18,
                      color: "#000",
                    }}
                  />
                </View>

                {/* Bill ID Input */}
                <View style={{ zIndex: 1000, elevation: 1000 }}>
                  <Text style={styles.title}>Bill ID:</Text>
                  <TextInput
                    style={[
                      styles.textInputStyle,
                      { color: "#000", fontSize: 20 },
                    ]}
                    value={contactNumber}
                    onChangeText={(text) => setContactNumber(text)}
                    placeholder="Enter Bill ID"
                  />
                </View>

                {/* Fetch Bill Button */}
                <View style={{ zIndex: 500, elevation: 500 }}>
                  {billLoading ? (
                    <View
                      style={{
                        flex: 1,
                        justifyContent: "center",
                        alignItems: "center",
                      }}
                    >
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
        <Modal
          animationType="slide"
          transparent={true}
          visible={showModal}
          onRequestClose={() => setShowModal(false)}
        >
          <View style={styles.modalBackground}>
            <View style={styles.modalContainer}>
              {billDetails ? (
                <View>
                  <Text style={styles.modalTitle}>Gas Bill Detail</Text>
                  <Text>Consumer Name : {billDetails.consumerName}</Text>
                  <Text>Bill Amount : {billDetails.billAmount}</Text>
                </View>
              ) : null}

              <TouchableOpacity
                style={styles.proceedButton}
                onPress={handlePayBill}
              >
                <Text style={{ color: "#fff" }}>
                  {loading ? "Processing..." : "Proceed to Pay"}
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
        <Modal
          animationType="slide"
          transparent={true}
          visible={errorModal}
          onRequestClose={() => setErrorModal(false)}
        >
          <View style={styles.modalBackground}>
            <View style={styles.modalContainer}>
              <Text>{errorMessage}</Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={handleErrorModal}
              >
                <Text style={{ color: "#fff" }}>Cancel </Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
        <Modal
          animationType="fade"
          transparent={true}
          visible={successModalShow}
          onRequestClose={toggleModal}
          style={{ backgroundColor: "#fff" }}
        >
          {/* <View style={styles.modalBackground}>
            <View style={styles.modalContainer}>
              <Text style={styles.modalTitle}>Payment Successful</Text>

              <Text>{successMessage}</Text>

              <TouchableOpacity
                style={styles.proceedButton}
                onPress={() => {
                  setSuccessModalShow(false);
                  setContactNumber("");
                  setBillDetails(null);
                  setProviderId("");
                }}
              >
                <Text style={{ color: "#fff" }}>Ok</Text>
              </TouchableOpacity>
            </View>
          </View> */}
          {billDetails && (
            <View style={styles.modalBackgroundShare}>
              <ViewShot
                ref={viewShotRef}
                options={{ format: "png", quality: 1 }}
              >
                <View
                  style={[
                    styles.modalContainerShare,
                    {
                      backgroundColor: "#FFF",
                      padding: 20,
                      gap: moderateScale(40),
                    },
                  ]}
                >
                  <View
                    style={{
                      backgroundColor: "#4CAF50",
                      borderRadius: 8,
                      paddingVertical: 10,
                      marginBottom: 20,
                    }}
                  >
                    <Text
                      style={{
                        color: "#fff",
                        fontWeight: "bold",
                        fontSize: 18,
                        textAlign: "center",
                        padding: moderateScale(10),
                      }}
                    >
                      {successMessage}
                    </Text>
                  </View>

                  <View style={{ marginBottom: moderateScale(40) }}>
                    <Text style={styles.modalTitle}>Gas Bill Detail</Text>
                    <Text style={styles.detailText}>
                      <Text style={styles.bold}>Consumer Name :</Text>
                      {billDetails.consumerName}
                    </Text>

                    <Text style={styles.detailText}>
                      <Text style={styles.bold}>Bill Amount :</Text>
                      {billDetails.billAmount} INR
                    </Text>
                    <Text style={styles.detailText}>
                      <Text style={styles.bold}>reference id : </Text>
                      {refId}
                    </Text>
                  </View>

                  <Text style={styles.footer}>Digital pay App</Text>
                </View>
              </ViewShot>

              <View
                style={{
                  marginTop: 20,
                  flexDirection: "row",
                  gap: 15,
                  justifyContent: "center",
                }}
              >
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
  container: {
    flex: 1,
    padding: 20,
    justifyContent: "center",
  },
  mainContainer: {
    padding: 20,
    backgroundColor: "#F6F4F0",
    borderRadius: 10,
    elevation: 5,
    gap: 10,
    height: height * 0.9,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 15,
  },
  midContainer: {
    marginTop: 10,
  },
  // dropdown: {
  //   marginBottom: 15,
  //   borderColor: "#4B83C3",
  //   borderRadius: 8,
  // },
  textInputStyle: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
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
    height: height * 0.7,
    backgroundColor: "#fff",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },

  detailText: {
    fontSize: 14,
    marginVertical: 4,
  },

  bold: {
    fontWeight: "bold",
  },

  footer: {
    textAlign: "center",
    fontStyle: "italic",
    marginTop: 10,
    color: "#999",
    fontWeight: 500,
    fontSize: moderateScale(20),
  },

  // proceedButton: {
  //   paddingHorizontal: 20,
  //   paddingVertical: 10,
  //   borderRadius: 8,
  // },

  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 15,
  },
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
    paddingHorizontal: 20,
    paddingVertical: 10,
  },

  dropdownWrapper: {
    position: "relative",
    marginBottom: 20,
    width: "100%",
    zIndex: 1000,
  },
  dropdown: {
    // borderColor: "#ccc",
    borderRadius: 8,
    marginBottom: 15,
    borderColor: "#4B83C3",
  },
  dropdownContainer: {
    borderColor: "#ccc",
    backgroundColor: "#fff",
  },
  buttonContainer: {
    backgroundColor: "#000",
    alignItems: "center",
    padding: 10,
    borderRadius: 10,
    zIndex: 1, // Ensure the button has a lower z-index
  },
  loaderContainer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 99,
  },
});

export default GasPay;
