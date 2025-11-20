import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Image,
  BackHandler,
  Alert,
} from "react-native";
import React, { useEffect, useState } from "react";
import { moderateScale } from "react-native-size-matters";
import { router } from "expo-router";
import * as Clipboard from "expo-clipboard";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LinearGradient } from "expo-linear-gradient";

const Profile = () => {
  const [userData, setUserData] = useState(null);
  useEffect(() => {
    const fetchData = async () => {
      const data = await AsyncStorage.getItem("myData");

      setUserData(JSON.parse(data));
      console.log(JSON.parse(data));
    };
    fetchData();
  }, []);

  const handleCopyCode = (referralCode) => {
    // Copy the referral code to the clipboard
    Clipboard.setStringAsync(referralCode);

    // Alert to notify the user that the code is copied
    Alert.alert(
      "Referral Code Copied",
      "Your referral code has been copied to clipboard!"
    );
  };

  useEffect(() => {
    const backAction = () => {
      router.back();
      return true;
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );

    return () => backHandler.remove(); // Cleanup on unmount
  }, []);

  return (
    <LinearGradient colors={["#00C853", "#1E88E5"]} style={{ flex: 1 }}>
      <SafeAreaView style={styles.mainContainer}>
        <View style={styles.profileContainer}>
          <View style={{ alignItems: "flex-end" }}>
            <TouchableOpacity
              style={{ top: moderateScale(-30) }}
              onPress={() => router.push("/(main)/UpdateProfile")}
            >
              <Image
                source={require("@/src/assets/images/Pencil 01.png")}
                resizeMode="contain"
                style={{
                  width: moderateScale(20),
                  height: moderateScale(20),

                  alignSelf: "flex-end",
                }}
              />
            </TouchableOpacity>
          </View>
          <View style={{ alignItems: "center" }}>
            {userData && (
              <Image
                source={{ uri: `${userData.image}` }}
                resizeMode="contain"
                style={{
                  width: moderateScale(150),
                  height: moderateScale(150),
                }}
              />
            )}
            {userData ? (
              <View style={{ alignItems: "center" }}>
                <Text style={{ fontSize: 17, fontWeight: 700 }}>
                  {userData.name}
                </Text>
                <Text style={{ fontSize: 17, opacity: 0.7 }}>
                  {`+91-${userData.phone}`}
                </Text>
                <Text style={{ fontSize: 17, opacity: 0.7 }}>
                  {userData.email}
                </Text>
              </View>
            ) : (
              <View>
                <Text>Parth</Text>
                <Text>+91-8785248210</Text>
                <Text>parth28@gmail.com</Text>
              </View>
            )}

            <Text>8785248210@upi</Text>
          </View>
          <View
            style={{ alignItems: "flex-start", justifyContent: "flex-start" }}
          >
            <Text style={{ fontSize: 17, fontWeight: 600 }}>Saved address</Text>
            {userData ? (
              <Text>{userData.address}</Text>
            ) : (
              <Text> Mansarovar Jaipur, Rajasthan,302020</Text>
            )}
          </View>
          {userData && (
            <View style={{ top: moderateScale(20), alignItems: "center" }}>
              <Text
                style={{ fontSize: 24, fontWeight: "bold", marginBottom: 10 }}
              >
                Your Referral Code
              </Text>
              <Text style={styles.codeText}>{userData.refrelCode}</Text>
              <TouchableOpacity
                style={styles.copyButton}
                onPress={() => handleCopyCode(userData.refrelCode)}
              >
                <Text style={styles.copyButtonText}>Copy Referral Code</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
};
const styles = StyleSheet.create({
  mainContainer: {
    height: "100%",
    flex: 1,
  },
  profileContainer: {
    backgroundColor: "#fff",
    margin: moderateScale(10),
    borderRadius: 10,
    paddingVertical: moderateScale(40),
    paddingHorizontal: 10,
  },
  addressButton: {
    backgroundColor: "#2E5077",
    borderRadius: 10,
    width: moderateScale(150),
    padding: 5,
    alignItems: "center",
  },
  codeText: {
    fontSize: 20,
    color: "#4CAF50",
    marginBottom: 20,
  },
  copyButton: {
    backgroundColor: "#2196F3",

    padding: 10,
    borderRadius: 5,
    width: moderateScale(200),
  },
  copyButtonText: {
    color: "#fff",
    fontSize: 16,
  },
});

export default Profile;
