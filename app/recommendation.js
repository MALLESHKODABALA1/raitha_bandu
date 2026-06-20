import { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import { API_BASE_URL, fetchApi, fetchApiWithAuth } from "../lib/apiConfig";
import { useTranslation } from "../lib/i18n";

export default function Recommendation() {
  const { t } = useTranslation();
  const [temperature, setTemperature] = useState("25");
  const [humidity, setHumidity] = useState("60");
  const [recommendation, setRecommendation] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [profileHint, setProfileHint] = useState(null);

  useEffect(() => {
    const loadProfileHint = async () => {
      try {
        const res = await fetchApiWithAuth(`${API_BASE_URL}/api/farmers/me`, {}, 7000);
        const data = await res.json();
        setProfileHint({
          location: data?.location || null,
          soilType: data?.soilType || null,
        });
      } catch {
        setProfileHint(null);
      }
    };

    loadProfileHint();
  }, []);

  // Better local crop recommendation logic
  const getLocalRecommendation = (temp, hum) => {
    let crops = [];

    temp = Number(temp);
    hum = Number(hum);

    // Validate that temperature and humidity are valid numbers
    if (isNaN(temp) || isNaN(hum) || temp === "" || hum === "") {
      return []; // Return empty array if inputs are invalid
    }

    if (temp >= 10 && temp <= 20 && hum >= 30 && hum <= 50) {
      crops = ["Wheat", "Barley", "Potato", "Cabbage"];
    } 
    else if (temp > 20 && temp <= 28 && hum >= 40 && hum <= 60) {
      crops = ["Maize", "Tomato", "Groundnut", "Soybean"];
    } 
    else if (temp > 28 && temp <= 35 && hum >= 60) {
      crops = ["Rice", "Cotton", "Sugarcane", "Banana"];
    } 
    else if (temp > 35) {
      crops = ["Bajra", "Jowar", "Sunflower", "Millets"];
    } 
    else if (hum > 75) {
      crops = ["Rice", "Cucumber", "Brinjal", "Pumpkin"];
    } 
    else {
      // Only show generic recommendations if we have valid inputs but no specific match
      crops = [
        "Tomato",
        "Potato",
        "Onion",
        "Spinach",
        "Carrot",
        "Brinjal",
        "Cucumber",
      ];
    }

    return crops;
  };

  const submitRecommendation = () => {
    setLoading(true);
    setRecommendation([]);
    setError(null);

    const temp = temperature.trim();
    const hum = humidity.trim();

    // Validate inputs first
    if (!temp || !hum) {
      setError(t('pleaseEnterTempHumidity') || 'Please enter both temperature and humidity.');
      setLoading(false);
      return;
    }

    const tempNum = Number(temp);
    const humNum = Number(hum);

    if (isNaN(tempNum) || isNaN(humNum)) {
      setError(t('enterValidNumbers') || 'Please enter valid numeric values.');
      setLoading(false);
      return;
    }

    if (tempNum < -50 || tempNum > 60) {
      setError(t('invalidTemperature') || 'Please enter a valid temperature range (-50°C to 60°C).');
      setLoading(false);
      return;
    }

    if (humNum < 0 || humNum > 100) {
      setError(t('invalidHumidity') || 'Please enter a valid humidity range (0% to 100%).');
      setLoading(false);
      return;
    }

    fetchApi(
      `${API_BASE_URL}/api/crops`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          temperature: tempNum,
          humidity: humNum,
        }),
      },
      8000
    )
      .then((response) => response.json())
      .then((data) => {
        if (data.crops && data.crops.length > 0) {
          setRecommendation(data.crops);
        } 
        else if (data.recommendedCrop) {
          setRecommendation([
            data.recommendedCrop,
            ...(data.alternatives || []),
          ]);
        } 
        else {
          const localCrops = getLocalRecommendation(temp, hum);
          if (localCrops.length > 0) {
            setRecommendation(localCrops);
            setError(t('usingLocalRecommendations') || 'Using local crop recommendations.');
          } else {
            setError(t('enterValidTempHumidity') || 'Please enter valid temperature and humidity values.');
          }
        }
      })
      .catch(() => {
        const localCrops = getLocalRecommendation(temp, hum);
        if (localCrops.length > 0) {
          setRecommendation(localCrops);
          setError(
            t('backendUnreachable') || 'Backend unreachable. Showing smart local recommendations.'
          );
        } else {
          setError(t('enterValidTempHumidity') || 'Please enter valid temperature and humidity values.');
        }
      })
      .finally(() => {
        setLoading(false);
      });
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>🌱 {t('cropRecommendation') || 'Crop Recommendation'}</Text>
      {profileHint?.soilType || profileHint?.location ? (
        <Text style={styles.profileHint}>
          {t('usingProfile') || 'Using profile'}: {profileHint.soilType ? `${t('soil') || 'Soil'} ${profileHint.soilType}` : ""}
          {profileHint.soilType && profileHint.location ? " · " : ""}
          {profileHint.location ? profileHint.location : ""}
        </Text>
      ) : null}

      <Text style={styles.description}>
        {t('enterTempHumidity') || 'Enter temperature and humidity to get suitable crop suggestions.'}
      </Text>

      <View style={styles.field}>
        <Text style={styles.label}>{t('temperature') || 'Temperature (°C)'}</Text>
        <TextInput
          style={styles.input}
          keyboardType="numeric"
          value={temperature}
          onChangeText={(value) =>
            setTemperature(value.replace(/[^0-9.-]/g, ""))
          }
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>{t('humidity') || 'Humidity (%)'}</Text>
        <TextInput
          style={styles.input}
          keyboardType="numeric"
          value={humidity}
          onChangeText={(value) =>
            setHumidity(value.replace(/[^0-9.-]/g, ""))
          }
        />
      </View>

      <TouchableOpacity
        style={styles.button}
        onPress={submitRecommendation}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#ffffff" />
        ) : (
          <Text style={styles.buttonText}>
            {t('getRecommendation') || 'Get Recommendation'}
          </Text>
        )}
      </TouchableOpacity>

      {recommendation.length > 0 && (
        <View style={styles.resultCard}>
          <Text style={styles.resultLabel}>
            ✅ {t('recommendedCrops') || 'Recommended Crops'} ({recommendation.length})
          </Text>

          {recommendation.map((crop, index) => (
            <Text key={index} style={styles.cropItem}>
              {index + 1}. {crop}
            </Text>
          ))}
        </View>
      )}

      {error && (
        <Text style={styles.error}>
          {error}
        </Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: "#f3fbf2",
    flexGrow: 1,
  },

  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 8,
    color: "#1f5f2f",
  },

  description: {
    fontSize: 16,
    color: "#4a4a4a",
    marginBottom: 24,
  },
  profileHint: {
    marginTop: 6,
    marginBottom: 10,
    color: "#2c5d2a",
    fontWeight: "700",
    fontSize: 13,
  },

  field: {
    marginBottom: 18,
  },

  label: {
    fontSize: 14,
    color: "#4d4d4d",
    marginBottom: 6,
  },

  input: {
    backgroundColor: "#ffffff",
    borderRadius: 14,
    padding: 14,
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#d4e5d5",
  },

  button: {
    marginTop: 8,
    backgroundColor: "#218838",
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: "center",
  },

  buttonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },

  resultCard: {
    marginTop: 26,
    borderRadius: 18,
    backgroundColor: "#ffffff",
    padding: 20,
    elevation: 5,
  },

  resultLabel: {
    color: "#2c5d2a",
    fontWeight: "700",
    marginBottom: 10,
    fontSize: 16,
  },

  cropItem: {
    fontSize: 16,
    color: "#1f5f2f",
    marginTop: 8,
    paddingLeft: 10,
  },

  error: {
    marginTop: 16,
    color: "#b00020",
    fontWeight: "700",
  },
});