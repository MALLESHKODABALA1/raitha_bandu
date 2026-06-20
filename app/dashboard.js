import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "../lib/i18n";
import LanguageSelector from "../components/LanguageSelector";

export default function Dashboard() {
  const router = useRouter();
  const { t } = useTranslation();

  return (
    <ScrollView style={styles.container}>

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>🌿 Raitha Bandu</Text>
        <Text style={styles.subtitle}>{t('headerSubtitle') || 'Smart Farming Assistant'}</Text>
        <LanguageSelector />
      </View>

      {/* Cards */}
      <TouchableOpacity style={styles.card}
        onPress={() => router.push("/weather")}>
        <Text style={styles.cardText}>{t('weatherTitle') || '🌦 Weather'}</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.card}
        onPress={() => router.push("/prices")}>
        <Text style={styles.cardText}>{t('cropPrices') || '💰 Crop Prices'}</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.card}
        onPress={() => router.push("/disease")}>
        <Text style={styles.cardText}>{t('diseaseDetectionTitle') || '🦠 Disease Detection'}</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.card}
        onPress={() => router.push("/schemes")}>
        <Text style={styles.cardText}>{t('governmentSchemes') || '🏛 Government Schemes'}</Text>
      </TouchableOpacity>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#e8f5e9",
    padding: 20
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#2e7d32",
    textAlign: "center",
    marginTop: 20
  },
  subtitle: {
    fontSize: 16,
    textAlign: "center",
    color: "#555",
    marginBottom: 20
  },
  header: {
    alignItems: "center",
    marginBottom: 20
  },
  card: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 15,
    marginBottom: 20,
    elevation: 5,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 5
  },
  cardText: {
    fontSize: 18,
    fontWeight: "600"
  }
});