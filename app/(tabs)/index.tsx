import React from "react";
import {
  ScrollView,
  Text,
  StyleSheet,
  TouchableOpacity,
  View,
  Platform,
  Dimensions,
} from "react-native";
import { useRouter } from "expo-router";
import { clearSession } from "../../lib/authStorage";
import Animated, {
  FadeInUp,
  Layout,
} from "react-native-reanimated";
import { useTranslation } from "../../lib/i18n";
import LanguageSelector from "../../components/LanguageSelector";

export default function Home() {
  const router = useRouter();
  const { t } = useTranslation();

  const onLogout = async () => {
    await clearSession();
    router.replace("/login");
  };

  const features = [
    {
      icon: "👤",
      title: t('profile') || "Profile",
      subtitle: t('profileSubtitle') || "Your land, soil and crop details",
      screen: "/profile",
      accent: "#234F3A",
    },
    {
      icon: "🌦",
      title: t('weather') || "Weather",
      subtitle: t('weatherSubtitle') || "Rain, wind and temperature outlook",
      screen: "/weather",
      accent: "#1F6B63",
    },
    {
      icon: "💰",
      title: t('marketPrices') || "Crop Prices",
      subtitle: t('pricesSubtitle') || "Live mandi market rates",
      screen: "/prices",
      accent: "#875A12",
    },
    {
      icon: "🌱",
      title: t('cropRecommendation') || "Crop Recommendation",
      subtitle: t('recommendationSubtitle') || "Best crop by soil and weather",
      screen: "/recommendation",
      accent: "#2F6D2F",
    },
    {
      icon: "🧪",
      title: t('soilHealth') || "Soil Health",
      subtitle: t('soilSubtitle') || "Crops, fertilizer and improvement tips",
      screen: "/soil",
      accent: "#5A3E2B",
    },
    {
      icon: "🔔",
      title: t('reminders') || "Reminders",
      subtitle: t('remindersSubtitle') || "Irrigation, fertilizer, harvesting",
      screen: "/notifications",
      accent: "#B45309",
    },
    {
      icon: "🎙",
      title: t('voiceHelp') || "Voice Help",
      subtitle: t('voiceSubtitle') || "Ask and hear recommendations",
      screen: "/voice" as const,
      accent: "#4F46E5",
    },
    {
      icon: "🦠",
      title: t('diseaseDetection') || "Disease Scanner",
      subtitle: t('diseaseSubtitle') || "Auto-detect and get treatment",
      screen: "/disease" as const,
      accent: "#7A2E2E",
    },
    {
      icon: "🏛",
      title: t('schemes') || "Schemes",
      subtitle: t('schemesSubtitle') || "Government support programs",
      screen: "/schemes" as const,
      accent: "#234A7A",
    },
  ] as const;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.bgOrbTop} />
      <View style={styles.bgOrbBottom} />

      <View style={styles.headerBox}>
        <View style={styles.headerTop}>
          <View style={styles.headerText}>
            <Text style={styles.eyebrow}>Digital Farming Partner</Text>
            <Text style={styles.header}>Raitha Bandu</Text>
            <Text style={styles.subHeader}>{t('headerSubtitle') || 'Grow smarter with daily farm intelligence'}</Text>
          </View>
          <LanguageSelector />
        </View>
      </View>

      {features.map((item, index) => (
        <Animated.View
          key={index}
          entering={FadeInUp.delay(120 + index * 90)}
          layout={Layout.springify()}
          style={styles.card}
        >
          <TouchableOpacity
            onPress={() => router.push(item.screen)}
            style={styles.button}
          >
            <View style={[styles.iconPill, { backgroundColor: item.accent }]}>
              <Text style={styles.iconText}>{item.icon}</Text>
            </View>
            <View style={styles.cardTextWrap}>
              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.cardSubtitle}>{item.subtitle}</Text>
            </View>
            <Text style={[styles.chevron, { color: item.accent }]}>›</Text>
          </TouchableOpacity>
        </Animated.View>
      ))}

      <TouchableOpacity style={styles.logoutButton} onPress={onLogout}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>

      <Text style={styles.footer}>Helping Farmers with Technology</Text>
    </ScrollView>
  );
}

const { width, height } = Dimensions.get('window');
const isWeb = Platform.OS === 'web';
const isDesktop = isWeb && width > 1024;
const isTablet = isWeb && width > 768 && width <= 1024;

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingHorizontal: isWeb ? (isDesktop ? 48 : isTablet ? 32 : 24) : 18,
    paddingTop: isWeb ? (isDesktop ? 48 : 32) : 24,
    paddingBottom: isWeb ? (isDesktop ? 48 : 40) : 34,
    backgroundColor: "#F4EFE5",
    alignItems: "center",
    ...(isWeb && {
      maxWidth: isDesktop ? 1200 : '100%',
      marginHorizontal: isDesktop ? 'auto' : 0,
    }),
  },
  bgOrbTop: {
    position: "absolute",
    top: -120,
    right: -70,
    width: 280,
    height: 280,
    borderRadius: 999,
    backgroundColor: "#D9E7CA",
  },
  bgOrbBottom: {
    position: "absolute",
    bottom: -90,
    left: -60,
    width: 220,
    height: 220,
    borderRadius: 999,
    backgroundColor: "#E6D7BD",
  },
  headerBox: {
    width: "100%",
    backgroundColor: "#234F3A",
    paddingVertical: isWeb ? (isDesktop ? 32 : 28) : 26,
    paddingHorizontal: isWeb ? (isDesktop ? 32 : 24) : 18,
    borderRadius: 26,
    marginTop: isWeb ? (isDesktop ? 32 : 24) : 20,
    marginBottom: isWeb ? (isDesktop ? 40 : 32) : 24,
    shadowColor: "#173527",
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 7,
    ...(isWeb && isDesktop && {
      maxWidth: 800,
    }),
  },
  eyebrow: {
    fontSize: 12,
    letterSpacing: 1,
    textTransform: "uppercase",
    color: "#B5D2BE",
    marginBottom: 8,
  },
  header: {
    fontSize: isWeb ? (isDesktop ? 56 : 48) : 42,
    fontWeight: "900",
    color: "#F2F7EC",
    textAlign: "center",
  },
  subHeader: {
    fontSize: isWeb ? (isDesktop ? 20 : 18) : 16,
    marginTop: 10,
    color: "#D4E6D8",
    lineHeight: isWeb ? (isDesktop ? 28 : 24) : 22,
    textAlign: "center",
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
  },
  headerText: {
    flex: 1,
    alignItems: 'center',
  },
  card: {
    width: "100%",
    backgroundColor: "#FBF9F4",
    borderRadius: 20,
    marginBottom: isWeb ? (isDesktop ? 20 : 16) : 13,
    shadowColor: "#695f4a",
    shadowOpacity: 0.16,
    shadowRadius: 11,
    elevation: 5,
    borderWidth: 1,
    borderColor: "#E9DFC9",
    overflow: "hidden",
    ...(isWeb && {
      maxWidth: isDesktop ? 600 : '100%',
      transition: 'all 0.2s ease',
      ':hover': {
        shadowOpacity: 0.25,
        shadowRadius: 16,
        transform: 'translateY(-2px)',
      },
    }),
  },
  button: {
    minHeight: isWeb ? (isDesktop ? 100 : 90) : 86,
    paddingVertical: isWeb ? (isDesktop ? 18 : 16) : 14,
    paddingHorizontal: isWeb ? (isDesktop ? 18 : 16) : 14,
    alignItems: "center",
    flexDirection: "row",
    ...(isWeb && {
      cursor: 'pointer',
      transition: 'background-color 0.2s ease',
      ':hover': {
        backgroundColor: 'rgba(245, 243, 237, 0.8)',
      },
    }),
  },
  iconPill: {
    width: isWeb ? (isDesktop ? 56 : 52) : 48,
    height: isWeb ? (isDesktop ? 56 : 52) : 48,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  iconText: {
    fontSize: isWeb ? (isDesktop ? 26 : 24) : 22,
  },
  cardTextWrap: {
    flex: 1,
    marginLeft: isWeb ? (isDesktop ? 16 : 14) : 12,
  },
  cardTitle: {
    fontSize: isWeb ? (isDesktop ? 28 : 26) : 24,
    fontWeight: "800",
    color: "#2D3A2C",
  },
  cardSubtitle: {
    marginTop: 3,
    fontSize: isWeb ? (isDesktop ? 15 : 14) : 13,
    color: "#6E7565",
    lineHeight: isWeb ? (isDesktop ? 20 : 18) : 16,
  },
  chevron: {
    fontSize: 32,
    fontWeight: "700",
    marginLeft: 8,
  },
  logoutButton: {
    marginTop: isWeb ? (isDesktop ? 20 : 16) : 12,
    backgroundColor: "#EFE4CD",
    borderColor: "#C7AF84",
    borderWidth: 1,
    paddingHorizontal: isWeb ? (isDesktop ? 36 : 32) : 28,
    paddingVertical: isWeb ? (isDesktop ? 16 : 14) : 13,
    borderRadius: 14,
    ...(isWeb && {
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      ':hover': {
        backgroundColor: "#E8D9B8",
        transform: 'translateY(-1px)',
      },
    }),
  },
  logoutText: {
    color: "#533A12",
    fontWeight: "700",
    fontSize: isWeb ? (isDesktop ? 19 : 18) : 17,
  },
  footer: {
    marginTop: isWeb ? (isDesktop ? 32 : 24) : 20,
    marginBottom: isWeb ? (isDesktop ? 16 : 12) : 10,
    fontSize: isWeb ? (isDesktop ? 16 : 15) : 14,
    color: "#5B694D",
    fontWeight: "600",
    textAlign: "center",
  },
});