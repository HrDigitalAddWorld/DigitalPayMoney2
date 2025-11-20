import { Drawer } from "expo-router/drawer";
import CustomHeader from "@/src/component/atoms/CustomHeader";
import DrawerContent from "../../component/atoms/DrawerContent";
import ProtectedRoute from "../protectedRoute/ProtectedRoute";

const MainStack = () => {
  return (
    <ProtectedRoute>
      <Drawer
        screenOptions={{
          header: ({ navigation }) => <CustomHeader navigation={navigation} />,
          headerShown: true,
          headerTransparent: true,
          drawerStyle: { backgroundColor: "#fff", width: 300 },
        }}
        drawerContent={(props) => <DrawerContent {...props} />}
      >
        <Drawer.Screen name="(tabs)" />
        <Drawer.Screen name="Profile" options={{ headerShown: false }} />
        <Drawer.Screen name="UpdateProfile" options={{ headerShown: false }} />
        <Drawer.Screen name="Electricity" options={{ headerShown: false }} />
        <Drawer.Screen name="DthRecharge" options={{ headerShown: false }} />
        <Drawer.Screen name="WaterPay" options={{ headerShown: false }} />
        <Drawer.Screen name="GasPay" options={{ headerShown: false }} />
        <Drawer.Screen name="LpgGasPay" options={{ headerShown: false }} />
        <Drawer.Screen name="LicBillPayment" options={{ headerShown: false }} />
        <Drawer.Screen name="MobileRecharge" options={{ headerShown: false }} />
        <Drawer.Screen name="BarCodeScanner" options={{ headerShown: false }} />
        <Drawer.Screen name="WalletToWallet" options={{ headerShown: false }} />
        <Drawer.Screen name="History" options={{ headerShown: false }} />
        <Drawer.Screen name="WalletTopUp" options={{ headerShown: false }} />
      </Drawer>
    </ProtectedRoute>
  );
};

export default MainStack;
