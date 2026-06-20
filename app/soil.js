import { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  Modal,
  Platform,
  Dimensions,
} from "react-native";
import { API_BASE_URL, fetchApi, fetchApiWithAuth } from "../lib/apiConfig";
import { useTranslation } from "../lib/i18n";

const COMMON_SOILS = [
  "Black",
  "Red",
  "Sandy",
  "Loamy",
  "Clay",
  "Alluvial",
  "Laterite",
  "Saline",
  "Peaty",
  "Chalky",
];

// Platform detection variables
const { width } = Dimensions.get("window");
const isWeb = Platform.OS === "web";
const isDesktop = isWeb && width > 1024;

function safeText(value, fallback = "") {
  const text = String(value ?? "").trim();
  return text.length ? text : fallback;
}

export default function Soil() {
  const { t } = useTranslation();

  // ✅ RED SOIL DEFAULT SELECTED
  const [soilType, setSoilType] = useState("Red");

  const [loading, setLoading] = useState(false);
  const [guidance, setGuidance] = useState(null);
  const [message, setMessage] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);

  const loadFromProfile = async () => {
    try {
      const response = await fetchApiWithAuth(
        `${API_BASE_URL}/api/farmers/me`,
        {},
        7000
      );
      const data = await response.json();

      // Only use profile soil if exists
      const profileSoil = safeText(data?.soilType, "");
      if (profileSoil) {
        setSoilType(profileSoil);
      } else {
        setSoilType("Red"); // keep Red default
      }
    } catch {
      setSoilType("Red"); // keep Red if API fails
    }
  };

  useEffect(() => {
    loadFromProfile();
  }, []);

  const getGuidance = async () => {
    if (!soilType || soilType.trim() === "") {
      setMessage("Please select a soil type.");
      return;
    }

    setLoading(true);
    setMessage("");
    setGuidance(null);

    try {
      const response = await fetchApi(
        `${API_BASE_URL}/api/soil/guidance?soilType=${encodeURIComponent(
          soilType
        )}`,
        {},
        8000
      );

      const data = await response.json();
      setGuidance(data);

      if (data?.message) setMessage(data.message);
    } catch {
      setGuidance({
        soilType: soilType,
        suitableCrops: ["Tomato", "Potato", "Onion", "Maize"],
        fertilizers: ["Use compost/FYM", "Balanced NPK"],
        tips: ["Add organic matter", "Use mulch"],
      });

      setMessage("Unable to load live guidance.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>{t("soilTitle")}</Text>
      <Text style={styles.subtitle}>{t("soilSubtitle")}</Text>

      {message ? <Text style={styles.message}>{message}</Text> : null}

      <View style={styles.card}>
        <Text style={styles.label}>{t("soilType")}</Text>

        <TouchableOpacity
          style={styles.dropdownButton}
          onPress={() => setShowDropdown(true)}
        >
          <Text style={styles.dropdownText}>
            {soilType ? t(soilType.toLowerCase()) : "Select Soil"}
          </Text>
          <Text style={styles.dropdownArrow}>▼</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, loading && styles.disabledButton]}
          onPress={getGuidance}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>{t("getGuidance")}</Text>
          )}
        </TouchableOpacity>
      </View>

      {guidance && (
        <>
          <View style={styles.resultCard}>
            <Text style={styles.resultTitle}>🌾 Suitable Crops</Text>
            {guidance.suitableCrops?.map((item, i) => (
              <Text key={i} style={styles.item}>
                • {item}
              </Text>
            ))}
          </View>

          <View style={styles.resultCard}>
            <Text style={styles.resultTitle}>Fertilizers</Text>
            {guidance.fertilizers?.map((item, i) => (
              <Text key={i} style={styles.item}>
                • {item}
              </Text>
            ))}
          </View>

          <View style={styles.resultCard}>
            <Text style={styles.resultTitle}>Tips</Text>
            {guidance.tips?.map((item, i) => (
              <Text key={i} style={styles.item}>
                • {item}
              </Text>
            ))}
          </View>
        </>
      )}

      {/* Dropdown Modal */}
      <Modal visible={showDropdown} transparent animationType="fade">
        <TouchableOpacity
          style={styles.modalOverlay}
          onPress={() => setShowDropdown(false)}
        >
          <View style={styles.dropdownModal}>
            <View style={styles.dropdownHeader}>
              <Text style={styles.dropdownTitle}>Select Soil Type</Text>
              <TouchableOpacity onPress={() => setShowDropdown(false)}>
                <Text style={styles.closeButton}>✕</Text>
              </TouchableOpacity>
            </View>

            {COMMON_SOILS.map((soil) => (
              <TouchableOpacity
                key={soil}
                style={styles.dropdownItem}
                onPress={() => {
                  setSoilType(soil);
                  setShowDropdown(false);
                }}
              >
                <Text style={styles.dropdownItemText}>
                  {t(soil.toLowerCase())}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 18,
    backgroundColor: "#f3fbf2",
  },
  title: {
    fontSize: 26,
    fontWeight: "900",
    color: "#1f5f2f",
    marginTop: 18,
  },
  subtitle: {
    marginTop: 6,
    color: "#555",
    marginBottom: 14,
  },
  message: {
    color: "#2c5d2a",
    marginBottom: 10,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: "#d4e5d5",
  },
  label: {
    fontWeight: "800",
    color: "#2c5d2a",
    marginBottom: 8,
  },
  dropdownButton: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: "#d4e5d5",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  dropdownText: {
    fontSize: 16,
    color: "#2c5d2a",
  },
  dropdownArrow: {
    color: "#2c5d2a",
  },
  button: {
    marginTop: 14,
    backgroundColor: "#218838",
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: "center",
  },
  disabledButton: {
    opacity: 0.6,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "800",
  },
  resultCard: {
    marginTop: 14,
    borderRadius: 18,
    backgroundColor: "#fff",
    padding: 16,
    borderWidth: 1,
    borderColor: "#d4e5d5",
  },
  resultTitle: {
    color: "#2c5d2a",
    fontWeight: "900",
    marginBottom: 10,
  },
  item: {
    marginBottom: 6,
    color: "#1f5f2f",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  dropdownModal: {
    backgroundColor: "#fff",
    borderRadius: 16,
    width: "90%",
    maxHeight: 400,
  },
  dropdownHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  dropdownTitle: {
    fontWeight: "700",
    fontSize: 16,
  },
  closeButton: {
    fontSize: 18,
  },
  dropdownItem: {
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  dropdownItemText: {
    color: "#2c5d2a",
    fontSize: 16,
  },
});