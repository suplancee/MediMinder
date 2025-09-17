import Ionicons from "@expo/vector-icons/Ionicons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Dimensions,
  Platform,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View
} from "react-native";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

// ✅ Safe storage helper
const storage = {
  async getItem(key: string) {
    if (Platform.OS === "web") {
      return Promise.resolve(localStorage.getItem(key));
    }
    return AsyncStorage.getItem(key);
  },
  async setItem(key: string, value: string) {
    if (Platform.OS === "web") {
      localStorage.setItem(key, value);
      return Promise.resolve();
    }
    return AsyncStorage.setItem(key, value);
  },
};

export default function SettingsScreen() {
  const router = useRouter();
  const [userRole, setUserRole] = useState<"self" | "caregiver">("self");
  const [qrModalVisible, setQrModalVisible] = useState(false);
  const [qrValue, setQrValue] = useState<string | null>(null);
  const [scannerVisible, setScannerVisible] = useState(false);
  const [scannedData, setScannedData] = useState<string | null>(null);
  const [isNotificationsEnabled, setIsNotificationsEnabled] = useState(true);
  const [isChatHeadEnabled, setIsChatHeadEnabled] = useState(true);

  // ✅ Load role & preferences
  useEffect(() => {
    (async () => {
      const savedRole = await storage.getItem("userRole");
      if (savedRole === "self" || savedRole === "caregiver") {
        setUserRole(savedRole);
      }
      const chatPref = await storage.getItem("chatHeadEnabled");
      if (chatPref !== null) setIsChatHeadEnabled(chatPref === "true");
    })();
  }, []);

  // ✅ Save role & chat preference
  useEffect(() => {
    storage.setItem("userRole", userRole);
  }, [userRole]);

  useEffect(() => {
    storage.setItem("chatHeadEnabled", String(isChatHeadEnabled));
  }, [isChatHeadEnabled]);

  return (
    <View style={{ flex: 1 }}>
      <LinearGradient
        colors={["#ff9a9e", "#a18cd1", "#4facfe"]}
        style={styles.gradientBackground}
      />

      <View style={styles.container}>
        <Text style={styles.header}>Settings</Text>

        {/* ✅ Show current role */}
        <Text style={styles.roleIndicator}>
          {userRole === "self" ? "Patient Mode" : "Caregiver Mode"}
        </Text>

        {/* Toggle role */}
        <TouchableOpacity
          style={[styles.button, { backgroundColor: "rgba(0,0,0,0.5)" }]}
          onPress={() =>
            setUserRole(userRole === "self" ? "caregiver" : "self")
          }
        >
          <Ionicons name="swap-horizontal-outline" size={24} color="#fff" />
          <Text style={styles.buttonText}>Switch Role</Text>
        </TouchableOpacity>

        {/* Notifications toggle */}
        <View style={[styles.button, { justifyContent: "space-between", paddingHorizontal: 20 }]}>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Ionicons name="notifications-outline" size={24} color="#fff" />
            <Text style={[styles.buttonText, { marginLeft: 12 }]}>Notifications</Text>
          </View>
          <Switch
            value={isNotificationsEnabled}
            onValueChange={setIsNotificationsEnabled}
            trackColor={{ false: "#767577", true: "#4facfe" }}
            thumbColor={isNotificationsEnabled ? "#fff" : "#f4f3f4"}
          />
        </View>

        {/* ✅ AI Chat Head toggle */}
        <View style={[styles.button, { justifyContent: "space-between", paddingHorizontal: 20 }]}>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Ionicons name="chatbubble-ellipses-outline" size={24} color="#fff" />
            <Text style={[styles.buttonText, { marginLeft: 12 }]}>AI Chat Head</Text>
          </View>
          <Switch
            value={isChatHeadEnabled}
            onValueChange={setIsChatHeadEnabled}
            trackColor={{ false: "#767577", true: "#4facfe" }}
            thumbColor={isChatHeadEnabled ? "#fff" : "#f4f3f4"}
          />
        </View>

        {/* Logout */}
        <TouchableOpacity style={styles.button} onPress={() => router.push("/user-selection")}>
          <Ionicons name="log-out-outline" size={24} color="#fff" />
          <Text style={styles.buttonText}>Logout</Text>
        </TouchableOpacity>

        <Text style={styles.version}>App Version: 1.0.0</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  gradientBackground: { ...StyleSheet.absoluteFillObject },
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  header: {
    fontSize: 32,
    fontWeight: "bold",
    marginBottom: 20,
    color: "#fff",
    textAlign: "center",
  },
  roleIndicator: {
    fontSize: 16,
    color: "#fff",
    backgroundColor: "rgba(0,0,0,0.3)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    marginBottom: 30,
    fontWeight: "600",
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.35)",
    borderRadius: 25,
    paddingVertical: 15,
    paddingHorizontal: 25,
    marginVertical: 10,
    width: "70%",
    justifyContent: "flex-start",
  },
  buttonText: {
    fontSize: 18,
    fontWeight: "600",
    marginLeft: 12,
    color: "#fff",
  },
  version: { marginTop: 40, fontSize: 16, color: "#fff" },
});
