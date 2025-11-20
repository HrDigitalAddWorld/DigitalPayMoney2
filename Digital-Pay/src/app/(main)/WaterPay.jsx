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
  Dimensions, // merged here
} from "react-native";
import DropDownPicker from "react-native-dropdown-picker";
import {
  waterBillApi,
  getbillDetails,
  handleSubmitBill,
} from "../services/LoginServices";
import { router } from "expo-router"; // or useRouter if needed
import { moderateScale } from "react-native-size-matters";
import { LinearGradient } from "expo-linear-gradient";
import LottieView from "lottie-react-native";
import ViewShot from "react-native-view-shot";
import * as Sharing from "expo-sharing";
import * as MediaLibrary from "expo-media-library";

// import * as FileSystem from "expo-file-system";

const { width, height } = Dimensions.get("window");

const WaterPay = () => {
  const [waterProviders, setWaterProviders] = useState([]);
  const [providerId, setProviderId] = useState(null);
  const [rrNumber, setRrNumber] = useState("");
  const [billDetails, setBillDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [successModalShow, setSuccessModalShow] = useState(false);
  const [errorModal, setErrorModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [checkLoader, setCheckLoader] = useState(false);
  // const [refId, setRefId] = useState("");

  const viewShotRef = useRef();
  const [permissionResponse, requestPermission] = MediaLibrary.usePermissions();

  const fetchBillDetails = async () => {
    if (!providerId || !rrNumber.trim()) {
      alert("Please select a provider and enter a valid consumer number");
      return;
    }
    try {
      setCheckLoader(true);
      const data = {
        operatorId: providerId,
        canumber: rrNumber,
        mode: "online",
        ad1: "pass value according to operator",
      };

      const response = await getbillDetails(data);
      if (response?.data?.status) {
        setBillDetails({
          consumerName: response.data.name,
          dueDate: response.data.duedate,
          billAmount: response.data.amount,
        });
        setShowModal(true);
        setCheckLoader(false);
      } else {
        alert("Fetch Failed");
        setCheckLoader(false);
      }
    } catch (e) {
      console.log(e.message);
      setCheckLoader(false);
    }
  };

  const handlePayBill = async () => {
    if (!billDetails) {
      alert("Please fetch the bill details before proceeding to payment.");
      return;
    }
    setShowModal(false);
    try {
      setLoading(true);
      const data = {
        BillType: "Water",
        operator: providerId,
        canumber: rrNumber,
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
      console.log("response return", response);

      if (response?.status === "SUCCESS") {
        setSuccessModalShow(true);
        setLoading(false);
        setSuccessMessage(response.data.message);
      }
    } catch (e) {
      setErrorMessage(e.response.data.message);
      setErrorModal(true);
      setLoading(false);
    }
  };

  const fetchOperators = async () => {
    try {
      setFetchLoading(true);
      const response = await waterBillApi();

      if (!response) {
        alert("Network Error");
        setFetchLoading(false);
        return;
      }
      const filteredProviders = response.data.data.filter(
        (provider) => provider.category === "Water"
      );

      setWaterProviders(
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
  }, []);

  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        router.back();
        return true;
      }
    );

    return () => {
      backHandler.remove();
    };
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
    setLoading(false);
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
          <Text style={[styles.title, styles.textCenter]}>
            Pay your Water Bill
          </Text>
          {fetchLoading ? (
            <View>
              <ActivityIndicator size="large" color="blue" />
            </View>
          ) : (
            <View style={styles.midContainer}>
              {/* Provider Dropdown */}
              <View style={{ zIndex: 2000, elevation: 2000 }}>
                <Text style={styles.title}>Water Service Provider</Text>
                <DropDownPicker
                  open={open}
                  value={providerId}
                  items={waterProviders}
                  setOpen={setOpen}
                  setValue={setProviderId}
                  setItems={setWaterProviders}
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

              {/* RR Number Input */}
              <View style={{ marginTop: 20, zIndex: 1000, elevation: 1000 }}>
                <Text style={styles.title}>RR number</Text>
                <TextInput
                  style={[
                    styles.textInputStyle,
                    { color: "#000", fontSize: 20 },
                  ]}
                  value={rrNumber}
                  onChangeText={(text) =>
                    setRrNumber(text.replace(/[^0-9]/g, ""))
                  }
                  placeholder="Enter RR Number"
                  keyboardType="numeric"
                />
              </View>

              {/* Fetch Bill Button */}
              <View style={{ marginTop: 20, zIndex: 500, elevation: 500 }}>
                {checkLoader ? (
                  <ActivityIndicator size="large" color="blue" />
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
                  <Text style={styles.modalTitle}>Water Bill Detail</Text>
                  <Text>Consumer Name : {billDetails.consumerName}</Text>
                  <Text>Due Date : {billDetails.dueDate}</Text>
                  <Text>Bill Amount : {billDetails.billAmount}</Text>
                </View>
              ) : null}

              <View>
                <TouchableOpacity
                  style={styles.proceedButton}
                  onPress={handlePayBill}
                >
                  <Text style={{ color: "#fff" }}>Proceed to Pay</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={handleCancleButton}
                >
                  <Text style={{ color: "#fff" }}>Cancel Payment</Text>
                </TouchableOpacity>
              </View>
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
          // Close the modal on back press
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
                  setRrNumber("");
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
                  <Text style={[styles.detailText, { marginTop: 10 }]}>
                    <Text style={styles.bold}> Bill Paid to:</Text>
                    {rrNumber}
                  </Text>
                  <Text style={styles.detailText}>
                    <Text style={styles.bold}>Amount:</Text>₹
                    {billDetails.billAmount}
                  </Text>
                  <Text style={styles.detailText}>
                    <Text style={styles.bold}>Due Date : </Text>
                    {billDetails.dueDate}
                  </Text>
                  <Text style={styles.footer}>Digital pay App</Text>
                </View>
              </ViewShot>

              <View style={{ marginTop: 20, flexDirection: "row", gap: 15 }}>
                <TouchableOpacity
                  style={[styles.proceedButton, { backgroundColor: "#25D366" }]}
                  onPress={async () => {
                    const uri = await viewShotRef.current.capture();
                    if (!permissionResponse?.granted) await requestPermission();

                    const asset = await MediaLibrary.createAssetAsync(uri);
                    await Sharing.shareAsync(asset.uri);
                  }}
                >
                  <Text style={{ color: "#fff" }}>Share </Text>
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
  dropdown: {
    marginBottom: 15,
    borderColor: "#ccc",
    // backgroundColor: "#4B83C3",
    // borderColor: "#4B83C3",
    borderRadius: 8,
  },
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
  },

  dropdownWrapper: {
    position: "relative",
    marginBottom: 20,
    width: "100%",
    zIndex: 1000, // Higher z-index for the dropdown wrapper
  },
  // dropdown: {
  //   borderColor: "#ccc",
  //   borderRadius: 8,
  // },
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

export default WaterPay;
