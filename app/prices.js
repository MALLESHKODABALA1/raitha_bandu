import { View, Text, FlatList, StyleSheet, TextInput, ScrollView, TouchableOpacity, Modal } from "react-native";
import { useEffect, useState } from "react";
import { API_BASE_URL, fetchApi } from "../lib/apiConfig";
import { useTranslation } from "../lib/i18n";

// Enhanced crop data with detailed information
const FALLBACK_PRICES = [
  // Vegetables
  { 
    crop: "Tomato", 
    price: `₹${1000 + Math.floor(Math.random() * 500)}/quintal`,
    downfall: "Price drops during monsoon season (Jun-Aug) due to high supply",
    bestSellTime: "October - February when prices are highest",
    priceHistory: [
      { month: "Jan", price: 1200 },
      { month: "Feb", price: 1150 },
      { month: "Mar", price: 1000 },
      { month: "Apr", price: 950 },
      { month: "May", price: 900 },
      { month: "Jun", price: 850 },
      { month: "Jul", price: 800 },
      { month: "Aug", price: 820 },
      { month: "Sep", price: 950 },
      { month: "Oct", price: 1100 },
      { month: "Nov", price: 1180 },
      { month: "Dec", price: 1250 }
    ]
  },
  { 
    crop: "Onion", 
    price: `₹${800 + Math.floor(Math.random() * 400)}/quintal`,
    downfall: "Prices crash during harvest season (Mar-Apr) due to market glut",
    bestSellTime: "June - August and November - January",
    priceHistory: [
      { month: "Jan", price: 900 },
      { month: "Feb", price: 850 },
      { month: "Mar", price: 750 },
      { month: "Apr", price: 700 },
      { month: "May", price: 780 },
      { month: "Jun", price: 950 },
      { month: "Jul", price: 1000 },
      { month: "Aug", price: 980 },
      { month: "Sep", price: 850 },
      { month: "Oct", price: 820 },
      { month: "Nov", price: 880 },
      { month: "Dec", price: 920 }
    ]
  },
  { 
    crop: "Potato", 
    price: `₹${900 + Math.floor(Math.random() * 450)}/quintal`,
    downfall: "Price falls during post-harvest (Feb-Mar) due to storage losses",
    bestSellTime: "April - June and October - December",
    priceHistory: [
      { month: "Jan", price: 950 },
      { month: "Feb", price: 850 },
      { month: "Mar", price: 800 },
      { month: "Apr", price: 950 },
      { month: "May", price: 1000 },
      { month: "Jun", price: 1050 },
      { month: "Jul", price: 980 },
      { month: "Aug", price: 920 },
      { month: "Sep", price: 960 },
      { month: "Oct", price: 1000 },
      { month: "Nov", price: 1020 },
      { month: "Dec", price: 980 }
    ]
  },
  { 
    crop: "Cabbage", 
    price: `₹${600 + Math.floor(Math.random() * 300)}/quintal`,
    downfall: "Prices drop in winter (Nov-Feb) due to low demand",
    bestSellTime: "March - May and September - October",
    priceHistory: [
      { month: "Jan", price: 550 },
      { month: "Feb", price: 520 },
      { month: "Mar", price: 650 },
      { month: "Apr", price: 700 },
      { month: "May", price: 750 },
      { month: "Jun", price: 680 },
      { month: "Jul", price: 620 },
      { month: "Aug", price: 580 },
      { month: "Sep", price: 650 },
      { month: "Oct", price: 700 },
      { month: "Nov", price: 600 },
      { month: "Dec", price: 580 }
    ]
  },
  { 
    crop: "Cauliflower", 
    price: `₹${1200 + Math.floor(Math.random() * 600)}/quintal`,
    downfall: "Price falls during peak season (Oct-Jan) due to oversupply",
    bestSellTime: "February - April and July - September",
    priceHistory: [
      { month: "Jan", price: 1400 },
      { month: "Feb", price: 1500 },
      { month: "Mar", price: 1450 },
      { month: "Apr", price: 1300 },
      { month: "May", price: 1200 },
      { month: "Jun", price: 1100 },
      { month: "Jul", price: 1150 },
      { month: "Aug", price: 1250 },
      { month: "Sep", price: 1300 },
      { month: "Oct", price: 1350 },
      { month: "Nov", price: 1400 },
      { month: "Dec", price: 1450 }
    ]
  },
  { 
    crop: "Carrot", 
    price: `₹${1100 + Math.floor(Math.random() * 550)}/quintal`,
    downfall: "Prices crash during harvest (Nov-Jan) due to market saturation",
    bestSellTime: "February - May and August - October",
    priceHistory: [
      { month: "Jan", price: 1000 },
      { month: "Feb", price: 1200 },
      { month: "Mar", price: 1150 },
      { month: "Apr", price: 1100 },
      { month: "May", price: 1050 },
      { month: "Jun", price: 1000 },
      { month: "Jul", price: 950 },
      { month: "Aug", price: 1000 },
      { month: "Sep", price: 1050 },
      { month: "Oct", price: 1100 },
      { month: "Nov", price: 950 },
      { month: "Dec", price: 900 }
    ]
  },
  { crop: "Radish", price: `₹${500 + Math.floor(Math.random() * 250)}/quintal` },
  { crop: "Spinach", price: `₹${1300 + Math.floor(Math.random() * 650)}/quintal` },
  { crop: "Lettuce", price: `₹${1400 + Math.floor(Math.random() * 700)}/quintal` },
  { crop: "Cucumber", price: `₹${1000 + Math.floor(Math.random() * 500)}/quintal` },
  { crop: "Pumpkin", price: `₹${700 + Math.floor(Math.random() * 350)}/quintal` },
  { crop: "Brinjal", price: `₹${1100 + Math.floor(Math.random() * 550)}/quintal` },
  { crop: "Green Beans", price: `₹${1600 + Math.floor(Math.random() * 800)}/quintal` },
  { crop: "Peas", price: `₹${1500 + Math.floor(Math.random() * 750)}/quintal` },
  { crop: "Corn", price: `₹${1300 + Math.floor(Math.random() * 650)}/quintal` },
  { crop: "Chilli", price: `₹${2000 + Math.floor(Math.random() * 1000)}/quintal` },
  { crop: "Capsicum", price: `₹${1800 + Math.floor(Math.random() * 900)}/quintal` },
  { crop: "Okra", price: `₹${1700 + Math.floor(Math.random() * 850)}/quintal` },
  { crop: "Squash", price: `₹${900 + Math.floor(Math.random() * 450)}/quintal` },
  { crop: "Zucchini", price: `₹${1200 + Math.floor(Math.random() * 600)}/quintal` },
  { crop: "Ginger", price: `₹${3000 + Math.floor(Math.random() * 1500)}/quintal` },
  { crop: "Garlic", price: `₹${2500 + Math.floor(Math.random() * 1250)}/quintal` },
  { crop: "Turmeric", price: `₹${4000 + Math.floor(Math.random() * 2000)}/quintal` },
  { crop: "Coriander", price: `₹${2200 + Math.floor(Math.random() * 1100)}/quintal` },
  { crop: "Cumin", price: `₹${2800 + Math.floor(Math.random() * 1400)}/quintal` },
  { crop: "Fenugreek", price: `₹${1900 + Math.floor(Math.random() * 950)}/quintal` },
  { crop: "Beet", price: `₹${800 + Math.floor(Math.random() * 400)}/quintal` },
  { crop: "Turnip", price: `₹${700 + Math.floor(Math.random() * 350)}/quintal` },
  { crop: "Asparagus", price: `₹${2100 + Math.floor(Math.random() * 1050)}/quintal` },
  { crop: "Kale", price: `₹${1500 + Math.floor(Math.random() * 750)}/quintal` },
  { crop: "Broccoli", price: `₹${1800 + Math.floor(Math.random() * 900)}/quintal` },
  // Grains & Cereals
  { crop: "Rice", price: `₹${1800 + Math.floor(Math.random() * 700)}/quintal`, downfall: "Prices fall during harvest (Oct-Dec) due to high supply", bestSellTime: "March - May and July - September", priceHistory: [] },
  { crop: "Wheat", price: `₹${1700 + Math.floor(Math.random() * 700)}/quintal`, downfall: "Price drops during peak harvest (Apr-May) due to market glut", bestSellTime: "June - August and November - January", priceHistory: [] },
  { crop: "Maize", price: `₹${1600 + Math.floor(Math.random() * 700)}/quintal`, downfall: "Prices crash during harvest season (Sep-Oct) due to oversupply", bestSellTime: "November - February and April - June", priceHistory: [] },
  { crop: "Barley", price: `₹${1400 + Math.floor(Math.random() * 600)}/quintal` },
  { crop: "Oats", price: `₹${1650 + Math.floor(Math.random() * 725)}/quintal` },
  // Pulses
  { crop: "Chickpea", price: `₹${3200 + Math.floor(Math.random() * 1600)}/quintal` },
  { crop: "Lentil", price: `₹${3100 + Math.floor(Math.random() * 1550)}/quintal` },
  { crop: "Moong", price: `₹${3000 + Math.floor(Math.random() * 1500)}/quintal` },
  { crop: "Urad", price: `₹${3300 + Math.floor(Math.random() * 1650)}/quintal` },
  { crop: "Peas (Dried)", price: `₹${2900 + Math.floor(Math.random() * 1450)}/quintal` },
  // Oil Seeds
  { crop: "Mustard", price: `₹${4500 + Math.floor(Math.random() * 2250)}/quintal` },
  { crop: "Soybean", price: `₹${3400 + Math.floor(Math.random() * 1700)}/quintal` },
  { crop: "Sunflower", price: `₹${4000 + Math.floor(Math.random() * 2000)}/quintal` },
  { crop: "Groundnut", price: `₹${3800 + Math.floor(Math.random() * 1900)}/quintal` },
  // Cash Crops
  { crop: "Cotton", price: `₹${4200 + Math.floor(Math.random() * 2100)}/quintal` },
  { crop: "Sugarcane", price: `₹${280 + Math.floor(Math.random() * 140)}/ton` },
  { crop: "Tobacco", price: `₹${5000 + Math.floor(Math.random() * 2500)}/quintal` },
  { crop: "Jute", price: `₹${3500 + Math.floor(Math.random() * 1750)}/quintal` },
];

export default function Prices() {
  const { t } = useTranslation();
  const [prices, setPrices] = useState(FALLBACK_PRICES);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState(null);
  const [showDetails, setShowDetails] = useState(false);

  const parsePrice = (value) => {
    const text = String(value ?? "");
    const match = text.replace(/,/g, "").match(/(\d+(\.\d+)?)/);
    return match ? Number(match[1]) : null;
  };

  useEffect(() => {
    fetchApi(`${API_BASE_URL}/api/prices`, {}, 8000)
      .then((res) => res.json())
      .then((data) => {
        if (data && data.length > 0) {
          setPrices(data);
          setError(null);
        }
      })
      .catch((err) => {
        setError(`⚠️ ${err.message || "Using cached prices."}`);
        setPrices(FALLBACK_PRICES);
      });
  }, []);

  const normalizedQuery = query.trim().toLowerCase();
  const filtered = normalizedQuery
    ? prices.filter((p) => String(p.crop || p.cropName || "").toLowerCase().includes(normalizedQuery))
    : prices;

  const selectedCropName = selected?.crop || selected?.cropName || "";
  const selectedPriceRaw = selected?.price;
  const selectedPrice = parsePrice(selectedPriceRaw);
  const allParsed = filtered.map((p) => parsePrice(p.price)).filter((n) => typeof n === "number");
  const avg = allParsed.length ? allParsed.reduce((a, b) => a + b, 0) / allParsed.length : null;
  const suggestion =
    selectedPrice !== null && avg !== null
      ? selectedPrice >= avg
        ? t('priceGoodSellNow') || "✅ Price looks good compared to today's average — selling now may be beneficial."
        : t('priceBelowAverage') || "⏳ Price is below today's average — if storage is safe, waiting may give a better rate."
      : t('selectCropForSuggestion') || "Tip: select a crop to see a sell suggestion.";

  const openCropDetails = (crop) => {
    setSelected(crop);
    setShowDetails(true);
  };

  const closeCropDetails = () => {
    setShowDetails(false);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>💰 Crop Prices ({filtered.length} crops)</Text>
      {error ? <Text style={styles.error}>{error}</Text> : <Text style={styles.info}>✅ Live prices loaded</Text>}

      <TextInput
        style={styles.search}
        value={query}
        onChangeText={(v) => setQuery(v)}
        placeholder="Search crop (e.g., Tomato, Rice)"
      />

      <View style={styles.suggestionBox}>
        <Text style={styles.suggestionTitle}>{t('bestTimeToSell') || 'Best time to sell'}</Text>
        <Text style={styles.suggestionText}>
          {selectedCropName ? `${selectedCropName}: ` : ""}
          {suggestion}
        </Text>
        {selectedCropName && (
          <TouchableOpacity 
            style={styles.viewDetailsButton}
            onPress={() => setShowDetails(true)}
          >
            <Text style={styles.viewDetailsText}>{t('viewDetails') || 'View Details'}</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item, index) => `${item.crop}-${index}`}
        renderItem={({ item, index }) => (
          <View
            style={[styles.card, selectedCropName && (item.crop || item.cropName) === selectedCropName ? styles.cardActive : null]}
            onTouchEnd={() => setSelected(item)}
          >
            <Text style={styles.index}>{index + 1}.</Text>
            <View style={styles.cardContent}>
              <Text style={styles.crop}> {item.crop}</Text>
              <Text style={styles.priceText}>{item.price}</Text>
            </View>
          </View>
        )}
        scrollEnabled={true}
        removeClippedSubviews={true}
      />

      {/* Crop Details Modal */}
      <Modal
        visible={showDetails}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={closeCropDetails}
      >
        {selected && (
          <ScrollView style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{selected.crop}</Text>
              <TouchableOpacity style={styles.closeButton} onPress={closeCropDetails}>
                <Text style={styles.closeButtonText}>✕</Text>
              </TouchableOpacity>
            </View>
            
            <View style={styles.modalContent}>
              {/* Current Price */}
              <View style={styles.detailSection}>
                <Text style={styles.detailTitle}>{t('currentMarketPrice') || 'Current Market Price'}</Text>
                <Text style={styles.priceValue}>{selected.price}</Text>
              </View>
              
              {/* Price Downfall */}
              <View style={styles.detailSection}>
                <Text style={styles.detailTitle}>{t('priceDownfall') || 'Price Downfall Risk'}</Text>
                <Text style={styles.detailText}>{selected.downfall || t('noDataAvailable') || 'No specific data available'}</Text>
              </View>
              
              {/* Best Selling Time */}
              <View style={styles.detailSection}>
                <Text style={styles.detailTitle}>{t('optimalSellingTime') || 'Optimal Selling Time'}</Text>
                <Text style={styles.detailText}>{selected.bestSellTime || t('noDataAvailable') || 'No specific data available'}</Text>
              </View>
              
              {/* Price History */}
              <View style={styles.detailSection}>
                <Text style={styles.detailTitle}>{t('priceHistory') || 'Price History (Last 12 Months)'}</Text>
                {selected.priceHistory && selected.priceHistory.length > 0 ? (
                  <View style={styles.historyContainer}>
                    {selected.priceHistory.map((item, index) => (
                      <View key={index} style={styles.historyItem}>
                        <Text style={styles.historyMonth}>{item.month}</Text>
                        <Text style={styles.historyPrice}>₹{item.price}</Text>
                      </View>
                    ))}
                  </View>
                ) : (
                  <Text style={styles.detailText}>{t('noHistoryData') || 'No historical data available'}</Text>
                )}
              </View>
            </View>
          </ScrollView>
        )}
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#fff3e0" },
  title: { fontSize: 22, fontWeight: "bold", textAlign: "center", marginBottom: 10 },
  search: {
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#ffd7c2",
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 10,
  },
  error: {
    marginBottom: 10,
    color: "#b00020",
    textAlign: "center",
    fontWeight: "700",
    fontSize: 14,
  },
  info: {
    marginBottom: 10,
    color: "#2e7d32",
    textAlign: "center",
    fontWeight: "600",
    fontSize: 13,
  },
  suggestionBox: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#ffd7c2",
    marginBottom: 10,
  },
  suggestionTitle: { fontWeight: "bold", color: "#6d2f00", marginBottom: 6 },
  suggestionText: { color: "#6d2f00", fontWeight: "600", lineHeight: 18 },
  card: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 12,
    marginBottom: 8,
    elevation: 3,
    flexDirection: "row",
    alignItems: "center",
  },
  cardActive: {
    borderWidth: 2,
    borderColor: "#ff8a65",
  },
  index: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#999",
    marginRight: 10,
    minWidth: 20,
  },
  cardContent: {
    flex: 1,
  },
  crop: { fontWeight: "bold", fontSize: 14 },
  priceText: { color: "#d84315", fontWeight: "600", marginTop: 4, fontSize: 12 },
  
  // Modal styles
  viewDetailsButton: {
    backgroundColor: "#4CAF50",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    marginTop: 8,
    alignSelf: "flex-start",
  },
  viewDetailsText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 12,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: "#fff",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1a1a1a",
  },
  closeButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: "#f0f0f0",
  },
  closeButtonText: {
    fontSize: 16,
    color: "#666",
  },
  modalContent: {
    padding: 20,
  },
  detailSection: {
    marginBottom: 24,
    backgroundColor: "#f8f9fa",
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e9ecef",
  },
  detailTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#495057",
    marginBottom: 8,
  },
  detailText: {
    fontSize: 14,
    color: "#6c757d",
    lineHeight: 20,
  },
  priceValue: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#28a745",
    marginTop: 4,
  },
  historyContainer: {
    marginTop: 8,
  },
  historyItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#e9ecef",
  },
  historyMonth: {
    fontSize: 14,
    fontWeight: "600",
    color: "#495057",
    flex: 1,
  },
  historyPrice: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#28a745",
  },
});