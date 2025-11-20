import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Alert,
  ActivityIndicator,
  Platform,
  Dimensions,
  Modal,
} from "react-native";
import * as ImageManipulator from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { moderateScale } from "react-native-size-matters";
import { updateProfile } from "../services/LoginServices";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

const FormData = global.FormData;

const UpdateProfile = () => {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [address, setAddress] = useState("");
  const [profileImage, setProfileImage] = useState(null);
  const [pickedImage, setPickedImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [successModal, setSuccessModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        let data = await AsyncStorage.getItem("myData");
        data = JSON.parse(data);
        if (data) {
          setUsername(data.name || "");
          setEmail(data.email || "");
          setPhoneNumber(data.phone || "");
          setAddress(data.address || "");
          setProfileImage(data.image || null);
        }
      } catch (error) {
        console.error("Error loading data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission Required", "Please allow gallery access.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled && result.assets?.length > 0) {
      const selected = result.assets[0];

      // Compress the image
      const compressed = await ImageManipulator.manipulateAsync(
        selected.uri,
        [],
        {
          compress: 0.3, // Adjust this if image is still too big
          format: ImageManipulator.SaveFormat.JPEG,
        }
      );

      const fileName = selected.fileName || `profile_${Date.now()}.jpg`;

      setPickedImage({
        uri: compressed.uri,
        fileName: fileName,
        name: fileName,
        type: "image/jpeg",
      });
      setProfileImage(compressed.uri);
    }
  };

  const handleProfileUpdate = async () => {
    if (!username || !address) {
      Alert.alert("Error", "Please fill all required fields.");
      return;
    }

    setLoading(true);

    const formData = new FormData();
    formData.append("name", username);
    formData.append("email", email);
    formData.append("phone", phoneNumber);
    formData.append("address", address);

    if (pickedImage) {
      try {
        // const response = await fetch(pickedImage.uri);
        // const blob = await response.blob();
        // console.log(3);
        // formData.append("image", blob, pickedImage);
        // console.log(4);
        if (Platform.OS === "web") {
          const response = await fetch(pickedImage.uri);
          const blob = await response.blob();
          formData.append("image", blob, pickedImage.fileName);
        } else {
          formData.append("image", {
            uri: pickedImage.uri,
            name: pickedImage.fileName,
            type: "image/jpeg",
          });
        }
      } catch (error) {
        console.error("Error converting image to blob:", error);
      }
    }

    try {
      const response = await updateProfile(formData);

      console.log("response gazg", response);

      if (response?.status === "SUCCESS") {
        setSuccessMessage("Profile updated successfully!");

        await AsyncStorage.setItem(
          "myData",
          JSON.stringify({
            name: username,
            email,
            phone: phoneNumber,
            address,
            image: pickedImage?.uri ?? profileImage,
          })
        );

        setSuccessModal(true);
      } else {
        Alert.alert("Failed", "Could not update profile.");
      }
    } catch (error) {
      Alert.alert("Error", "Something went wrong.");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const navigateToLogin = async () => {
    await AsyncStorage.removeItem("myData");
    setSuccessModal(false);
    router.push("/(auth)");
  };

  return (
    <LinearGradient colors={["#00C853", "#1E88E5"]} style={{ flex: 1 }}>
      <SafeAreaView style={styles.mainContainer}>
        <View style={styles.innerContainer}>
          {loading ? (
            <ActivityIndicator size="large" color="#000" />
          ) : (
            <ScrollView>
              <View style={styles.imageContainer}>
                <Image
                  source={{ uri: profileImage }}
                  style={styles.profileImage}
                />
                <TouchableOpacity
                  onPress={pickImage}
                  style={styles.uploadButton}
                >
                  <Text style={styles.uploadText}>Upload Image</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.midContainer}>
                <InputField
                  label="Username"
                  value={username}
                  setValue={setUsername}
                />
                <InputField label="Email" value={email} editable={false} />
                <InputField
                  label="Phone Number"
                  value={phoneNumber}
                  editable={false}
                />
                <InputField
                  label="Address"
                  value={address}
                  setValue={setAddress}
                  multiline
                />

                <TouchableOpacity
                  style={styles.updateButton}
                  onPress={handleProfileUpdate}
                >
                  <Text style={styles.updateButtonText}>Update Profile</Text>
                </TouchableOpacity>

                <Modal
                  animationType="fade"
                  transparent={true}
                  visible={successModal}
                  onRequestClose={() => setSuccessModal(false)}
                >
                  <View style={styles.modalBackground}>
                    <View style={styles.modalContainer}>
                      <Text style={styles.modalTitle}>{successMessage}</Text>
                      <TouchableOpacity onPress={navigateToLogin}>
                        <Text style={styles.successbutton}>Ok</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </Modal>
              </View>
            </ScrollView>
          )}
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
};

const InputField = ({
  label,
  value,
  setValue,
  editable = true,
  multiline = false,
}) => (
  <View>
    <Text>{label}</Text>
    <TextInput
      style={styles.inputField}
      value={value}
      onChangeText={setValue}
      editable={editable}
      multiline={multiline}
      textAlignVertical={multiline ? "top" : "center"}
    />
  </View>
);

const styles = StyleSheet.create({
  mainContainer: { flex: 1 },
  innerContainer: {
    paddingHorizontal: moderateScale(10),
    paddingVertical: moderateScale(10),
  },
  imageContainer: { alignItems: "center" },
  profileImage: {
    width: moderateScale(100),
    height: moderateScale(100),
    borderRadius: moderateScale(50),
    backgroundColor: "#ddd",
  },
  uploadButton: {
    marginTop: 10,
    backgroundColor: "#171F1D",
    padding: 10,
    borderRadius: 10,
  },
  uploadText: { color: "#FFF" },
  midContainer: {
    backgroundColor: "#F6F4F0",
    padding: 10,
    borderRadius: 10,
    marginTop: moderateScale(10),
  },
  inputField: {
    borderWidth: 1,
    padding: moderateScale(5),
    borderRadius: 10,
    marginBottom: moderateScale(10),
  },
  updateButton: {
    backgroundColor: "#171F1D",
    padding: 10,
    borderRadius: 10,
    alignItems: "center",
    marginTop: moderateScale(10),
  },
  updateButtonText: { color: "#FFF" },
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
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 15,
    textAlign: "center",
  },
  successbutton: {
    backgroundColor: "#04d43c",
    color: "#fff",
    padding: 10,
    borderRadius: 10,
    marginTop: 20,
    textAlign: "center",
  },
});

export default UpdateProfile;
