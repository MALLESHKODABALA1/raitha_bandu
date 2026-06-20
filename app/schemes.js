import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Linking,
  Alert,
  ScrollView,
  TextInput,
} from "react-native";
import { useTranslation } from "../lib/i18n";

const FALLBACK_SCHEMES = [
  {
    name: "PM Kisan Yojana",
    description: "₹6000 yearly support for farmers.",
    link: "https://pmkisan.gov.in",
    category: "Financial Support",
    eligibility: "All farmers",
    benefits: ["Cash Support", "Direct Transfer"],
  },
  {
    name: "Crop Insurance Scheme",
    description: "Insurance protection for crop loss.",
    link: "https://pmfby.gov.in",
    category: "Insurance",
    eligibility: "Registered farmers",
    benefits: ["Crop Protection", "Loss Coverage"],
  },
  {
    name: "Soil Health Card",
    description: "Free soil testing and fertilizer guidance.",
    link: "https://soilhealth.dac.gov.in",
    category: "Soil Management",
    eligibility: "All farmers",
    benefits: ["Soil Test", "Crop Advice"],
  },
];

export default function Schemes() {
  const { t } = useTranslation();
  const [schemes, setSchemes] = useState(FALLBACK_SCHEMES);
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedScheme, setExpandedScheme] = useState(null);
  const [isSearchActive, setIsSearchActive] = useState(false);

  useEffect(() => {
    setSchemes(FALLBACK_SCHEMES);
  }, []);

  // SEARCH FILTER - Only filter when search is explicitly activated
  const filteredSchemes = isSearchActive && searchQuery
    ? schemes.filter(
        (item) =>
          item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.description.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : schemes;

  // FIXED LINK FUNCTION
  const openLink = async (url) => {
    if (!url) {
      Alert.alert(t('error') || "Error", t('noWebsiteAvailable') || "No website available");
      return;
    }

    try {
      let finalUrl = url.trim();

      if (
        !finalUrl.startsWith("http://") &&
        !finalUrl.startsWith("https://")
      ) {
        finalUrl = "https://" + finalUrl;
      }

      await Linking.openURL(finalUrl);
    } catch (error) {
      console.log("Link Error:", error);
      Alert.alert(t('error') || "Error", t('failedToOpenWebsite') || "Failed to open website");
    }
  };

  const toggleExpand = (id) => {
    setExpandedScheme(expandedScheme === id ? null : id);
  };

  const renderItem = ({ item, index }) => {
    const id = `${item.name}-${index}`;
    const isExpanded = expandedScheme === id;

    return (
      <View style={styles.card}>
        <View style={styles.titleRow}>
          <View style={styles.nameContainer}>
            <Text style={[
              styles.name,
              item.name === "Soil Health Card" && styles.soilSchemeName
            ]}>
              {index + 1}. 🌾 
            </Text>
            <TouchableOpacity onPress={() => openLink(item.link)}>
              <Text style={[
                styles.name,
                item.name === "Soil Health Card" && styles.soilSchemeName,
                { color: 'red' }
              ]}>
                {item.name}
              </Text>
            </TouchableOpacity>
          </View>
          
          <TouchableOpacity 
            style={styles.expandButton}
            onPress={() => toggleExpand(id)}
          >
            <Text style={styles.expandButtonText}>
              {isExpanded ? '▼' : '▶'}
            </Text>
          </TouchableOpacity>
        </View>

        <Text
          style={styles.desc}
          numberOfLines={isExpanded ? undefined : 2}
        >
          {item.description}
        </Text>

        <TouchableOpacity
          style={styles.linkButton}
          onPress={() => openLink(item.link)}
        >
          <Text style={styles.linkText}>🌐 {t('visitWebsite') || 'Visit Website'}</Text>
        </TouchableOpacity>

        {isExpanded && (
          <View style={styles.extraBox}>
            <Text style={styles.label}>
              {t('category') || 'Category'}: <Text style={styles.value}>{item.category}</Text>
            </Text>

            <Text style={styles.label}>
              {t('eligibility') || 'Eligibility'}:{" "}
              <Text style={styles.value}>{item.eligibility}</Text>
            </Text>

            <Text style={styles.label}>
              {t('benefits') || 'Benefits'}:{" "}
              <Text style={styles.value}>
                {item.benefits.join(", ")}
              </Text>
            </Text>
          </View>
        )}
      </View>
    );
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>🌾 {t('governmentSchemes') || 'Government Schemes'}</Text>

      <View style={styles.searchContainer}>
        <TextInput
          placeholder={t('searchSchemes') || 'Search schemes...'}
          value={searchQuery}
          onChangeText={setSearchQuery}
          style={styles.search}
        />
        <TouchableOpacity
          style={styles.searchButton}
          onPress={() => setIsSearchActive(true)}
        >
          <Text style={styles.searchButtonText}>🔍</Text>
        </TouchableOpacity>
        {isSearchActive && (
          <TouchableOpacity
            style={styles.clearButton}
            onPress={() => {
              setSearchQuery("");
              setIsSearchActive(false);
            }}
          >
            <Text style={styles.clearButtonText}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={filteredSchemes}
        keyExtractor={(item, index) => index.toString()}
        renderItem={renderItem}
        scrollEnabled={false}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#E8F5E9",
    padding: 15,
  },

  title: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 15,
    color: "#1B5E20",
  },

  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
  },
  search: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 10,
    fontSize: 16,
    flex: 1,
  },
  clearButton: {
    padding: 8,
    marginLeft: 10,
    backgroundColor: "#ddd",
    borderRadius: 15,
    width: 30,
    height: 30,
    justifyContent: "center",
    alignItems: "center",
  },
  clearButtonText: {
    fontSize: 16,
    color: "#666",
  },
  searchButton: {
    padding: 8,
    marginLeft: 10,
    backgroundColor: "#2E7D32",
    borderRadius: 15,
    width: 30,
    height: 30,
    justifyContent: "center",
    alignItems: "center",
  },
  searchButtonText: {
    fontSize: 14,
    color: "#fff",
  },

  card: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 3,
  },

  name: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#1B5E20",
    textDecorationLine: "underline",
  },
  soilSchemeName: {
    color: "#D32F2F",
  },
  nameContainer: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },

  expandButton: {
    padding: 8,
    borderRadius: 15,
    backgroundColor: "#e9ecef",
  },

  expandButtonText: {
    fontSize: 12,
    color: "#666",
  },

  desc: {
    marginTop: 8,
    fontSize: 14,
    color: "#555",
  },

  linkButton: {
    backgroundColor: "#2E7D32",
    padding: 10,
    borderRadius: 8,
    marginTop: 10,
    alignSelf: "flex-start",
  },

  linkText: {
    color: "#fff",
    fontWeight: "bold",
  },

  extraBox: {
    marginTop: 12,
    backgroundColor: "#F1F8E9",
    padding: 10,
    borderRadius: 8,
  },

  label: {
    fontWeight: "bold",
    marginBottom: 6,
    color: "#333",
  },

  value: {
    fontWeight: "normal",
    color: "#555",
  },
});