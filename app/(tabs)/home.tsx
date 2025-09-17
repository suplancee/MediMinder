import { LinearGradient } from "expo-linear-gradient";
import { useEffect, useState } from "react";
import {
  FlatList,
  Image,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";
import FloatingChatHead from "../../components/ui/FloatingChatHead";

// ✅ Safe storage helper for mobile + web
const storage = {
  async getItem(key: string) {
    if (Platform.OS === "web") return Promise.resolve(localStorage.getItem(key));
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

const meds = [
  { id: "1", time: "8:00 AM", name: "Metformin", dosage: "500mg", image: require("../../assets/images/icon.jpg") },
  { id: "2", time: "12:00 PM", name: "Amlodipine", dosage: "10mg", image: require("../../assets/images/icon.jpg") },
  { id: "3", time: "8:00 PM", name: "Atorvastatin", dosage: "20mg", image: null },
];

export default function Home() {
  const [status, setStatus] = useState<{ [key: string]: string }>({});
  const [zoomImage, setZoomImage] = useState<any>(null);
  const [modalVisible, setModalVisible] = useState(false);

  // ✅ Chat head toggle state
  const [showChatHead, setShowChatHead] = useState(true);

  useEffect(() => {
    // Load saved chat head preference
    (async () => {
      const saved = await storage.getItem("chatHeadEnabled");
      if (saved !== null) setShowChatHead(saved === "true");
    })();

    // Listen for changes while app is running
    const interval = setInterval(async () => {
      const saved = await storage.getItem("chatHeadEnabled");
      if (saved !== null) setShowChatHead(saved === "true");
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const handlePress = (id: string) => {
    setStatus((prev) => {
      const current = prev[id];
      if (current === "Taken") return { ...prev, [id]: "Missed" };
      if (current === "Missed") return { ...prev, [id]: "Take Now" };
      return { ...prev, [id]: "Taken" };
    });
  };

  const handleImagePress = (image: any) => {
    if (image) {
      setZoomImage(image);
      setModalVisible(true);
    }
  };

  return (
    <LinearGradient colors={["#667eea", "#764ba2"]} style={styles.container}>
      <Text style={styles.header}>Today's Medications</Text>

      <FlatList
        data={meds}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => {
          const currentStatus = status[item.id] || "Take Now";
          return (
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.time}>{item.time}</Text>
                <TouchableOpacity
                  style={[
                    styles.statusButton,
                    currentStatus === "Taken"
                      ? styles.taken
                      : currentStatus === "Missed"
                      ? styles.missed
                      : styles.takeNow,
                  ]}
                  onPress={() => handlePress(item.id)}
                >
                  <Text style={styles.statusText}>{currentStatus}</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.medicationInfo}>
                {item.image ? (
                  <TouchableOpacity onPress={() => handleImagePress(item.image)}>
                    <Image source={item.image} style={styles.medicationImage} />
                  </TouchableOpacity>
                ) : (
                  <View style={styles.placeholderImage}>
                    <Text style={styles.placeholderText}>💊</Text>
                  </View>
                )}

                <View style={styles.medicationDetails}>
                  <Text style={styles.name}>{item.name}</Text>
                  <Text style={styles.dosage}>{item.dosage}</Text>
                </View>
              </View>
            </View>
          );
        }}
      />

      {/* Zoom Modal */}
      <Modal visible={modalVisible} transparent onRequestClose={() => setModalVisible(false)}>
        <TouchableWithoutFeedback onPress={() => setModalVisible(false)}>
          <View style={styles.modalContainer}>
            {zoomImage && <Image source={zoomImage} style={styles.zoomedImage} />}
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      {/* ✅ Floating Chat Head (only if enabled) */}
      {showChatHead && <FloatingChatHead />}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: Platform.OS === "web" ? 30 : 60,
    paddingHorizontal: 16,
  },
  header: {
    fontSize: 26,
    fontFamily: "SpaceMono",
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 20,
    textAlign: "center",
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 20,
    marginBottom: 18,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 5,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  time: {
    fontSize: 16,
    fontFamily: "SpaceMono",
    color: "#764ba2",
    fontWeight: "bold",
  },
  medicationInfo: { flexDirection: "row", alignItems: "center" },
  medicationImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 15,
    resizeMode: "cover",
  },
  placeholderImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 15,
    backgroundColor: "#f3f4f6",
    justifyContent: "center",
    alignItems: "center",
  },
  placeholderText: { fontSize: 24 },
  medicationDetails: { flex: 1 },
  name: {
    fontSize: 22,
    fontFamily: "SpaceMono",
    fontWeight: "bold",
    color: "#333",
  },
  dosage: {
    fontSize: 16,
    fontFamily: "SpaceMono",
    color: "#666",
    marginTop: 4,
  },
  statusButton: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 14,
    fontFamily: "SpaceMono",
    fontWeight: "600",
    color: "#fff",
  },
  takeNow: { backgroundColor: "#667eea" },
  taken: { backgroundColor: "#28a745" },
  missed: { backgroundColor: "#dc3545" },
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.8)",
  },
  zoomedImage: { width: "90%", height: "70%", resizeMode: "contain" },
});
