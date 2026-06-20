import { View, Text, FlatList, StyleSheet } from "react-native";
import { useEffect, useState } from "react";
import { API_BASE_URL } from "../lib/apiConfig";
import { useTranslation } from "../lib/i18n";

export default function Prices() {
  const { t } = useTranslation();
  const [prices, setPrices] = useState([]);

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/prices`)
      .then((res) => res.json())
      .then((data) => setPrices(data))
      .catch((err) => console.log(err));
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>💰 {t('cropPrices') || 'Crop Prices'}</Text>

      <FlatList
        data={prices}
        keyExtractor={(item, index) => index.toString()}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.crop}>🌾 {item.crop}</Text>
            <Text>{item.price}</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#fff3e0" },
  title: { fontSize: 22, textAlign: "center", marginBottom: 15 },
  card: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 15,
    marginBottom: 10,
    elevation: 4
  },
  crop: { fontWeight: "bold" }
});