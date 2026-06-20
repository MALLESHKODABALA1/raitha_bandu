import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity, ScrollView, Platform, Dimensions } from "react-native";
import { useEffect, useState } from "react";
import Animated, { FadeIn, Layout } from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { useTranslation } from "../lib/i18n";

const DEFAULT_LOCATION = {
  latitude: 13.0072,
  longitude: 76.0962,
  place: "Hassan, Karnataka",
};

const weatherCodeMap = {
  0: "Clear sky",
  1: "Mainly clear",
  2: "Partly cloudy",
  3: "Overcast",
  45: "Fog",
  48: "Depositing rime fog",
  51: "Light drizzle",
  53: "Moderate drizzle",
  55: "Dense drizzle",
  56: "Light freezing drizzle",
  57: "Dense freezing drizzle",
  61: "Slight rain",
  63: "Moderate rain",
  65: "Heavy rain",
  66: "Light freezing rain",
  67: "Heavy freezing rain",
  71: "Slight snow fall",
  73: "Moderate snow fall",
  75: "Heavy snow fall",
  77: "Snow grains",
  80: "Slight rain showers",
  81: "Moderate rain showers",
  82: "Violent rain showers",
  85: "Slight snow showers",
  86: "Heavy snow showers",
  95: "Thunderstorm",
  96: "Thunderstorm with slight hail",
  99: "Thunderstorm with heavy hail",
};

export default function Weather() {
  const { t } = useTranslation();
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const buildAlertsAndTips = (currentWeather, dailyForecast) => {
    const alerts = [];
    const tips = [];

    const codes = dailyForecast?.weathercode || [];
    const highs = dailyForecast?.temperature_2m_max || [];
    const lows = dailyForecast?.temperature_2m_min || [];
    const days = dailyForecast?.time || [];

    const anyRain = codes.some((code) => [61, 63, 65, 80, 81, 82, 95, 96, 99].includes(code));
    const anyHeavyRain = codes.some((code) => [65, 82, 99].includes(code));
    const anyWindy = typeof currentWeather?.windspeed === "number" && currentWeather.windspeed >= 25;

    if (anyHeavyRain) alerts.push("Heavy rain likely this week");
    else if (anyRain) alerts.push("Rain possible this week");

    if (anyWindy) alerts.push("Strong wind today");

    const todayHigh = typeof highs?.[0] === "number" ? highs[0] : null;
    const tomorrowHigh = typeof highs?.[1] === "number" ? highs[1] : null;
    if (todayHigh !== null && tomorrowHigh !== null && Math.abs(tomorrowHigh - todayHigh) >= 6) {
      alerts.push("Temperature change expected tomorrow");
    }

    if (alerts.length === 0) alerts.push("No major alerts detected");

    if (anyRain) tips.push("Rain expected: reduce irrigation and ensure field drainage is clear.");
    if (anyHeavyRain) tips.push("Heavy rain: avoid fertilizer spray today; protect stored seeds and produce.");
    if (anyWindy) tips.push("Windy: secure shade nets and support young plants to prevent lodging.");

    const coolNight = typeof lows?.[0] === "number" && lows[0] <= 12;
    if (coolNight) tips.push("Cool night: cover seedlings and avoid late-evening watering.");

    if (tips.length === 0) tips.push("Maintain regular irrigation and monitor crop health daily.");

    const upcomingSummary =
      days?.length && highs?.length
        ? `Next: ${safeText(days[0], "Today")} high ${highs[0]}°C, low ${lows[0]}°C`
        : "Weekly forecast available when connected.";

    return { alerts, tips, upcomingSummary };
  };

  const safeText = (value, fallback) => {
    const text = String(value ?? "").trim();
    return text.length ? text : fallback;
  };

  const loadWeather = () => {
    setLoading(true);
    setError(null);

    const url = `https://api.open-meteo.com/v1/forecast?latitude=${DEFAULT_LOCATION.latitude}&longitude=${DEFAULT_LOCATION.longitude}&current_weather=true&daily=temperature_2m_max,temperature_2m_min,weathercode&timezone=auto`;

    fetch(url)
      .then((res) => {
        if (!res.ok) {
          throw new Error("Unable to fetch weather data");
        }
        return res.json();
      })
      .then((data) => {
        setWeather(data);
      })
      .catch((err) => {
        setError(err.message || "Something went wrong");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadWeather();
  }, []);

  const current = weather?.current_weather;
  const forecast = weather?.daily;
  const guidance = buildAlertsAndTips(current, forecast);

  return (
    <LinearGradient colors={["#79b7f8", "#d6f0ff"]} style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>{t('weatherTitle')}</Text>
        <Text style={styles.subtitle}>{DEFAULT_LOCATION.place}</Text>

        {loading && <ActivityIndicator size="large" color="#1a73e8" style={styles.indicator} />}

        {error && (
          <Animated.View entering={FadeIn} style={styles.messageBox} layout={Layout.springify()}>
            <Text style={styles.error}>⚠️ {error}</Text>
            <Text style={styles.message}>{t('showingGuidance') || 'Showing helpful guidance. Try refresh when online.'}</Text>
          </Animated.View>
        )}

        {current && (
          <Animated.View entering={FadeIn.duration(500)} layout={Layout.springify()} style={styles.card}>
            <Text style={styles.cardTitle}>{t('currentConditions')}</Text>
            <Text style={styles.cardText}>🌡 {t('temp')}: {current.temperature}°C</Text>
            <Text style={styles.cardText}>💨 {t('wind')}: {current.windspeed} km/h</Text>
            <Text style={styles.cardText}>☁️ {t('condition')}: {weatherCodeMap[current.weathercode] ?? "Unknown"}</Text>
          </Animated.View>
        )}

        <Animated.View entering={FadeIn.duration(650).delay(80)} layout={Layout.springify()} style={styles.card}>
          <Text style={styles.cardTitle}>{t('alerts')}</Text>
          {guidance.alerts.map((a, idx) => (
            <Text key={idx} style={styles.cardText}>
              ⚠️ {a}
            </Text>
          ))}
          <Text style={styles.smallText}>{guidance.upcomingSummary}</Text>
        </Animated.View>

        <Animated.View entering={FadeIn.duration(700).delay(120)} layout={Layout.springify()} style={styles.card}>
          <Text style={styles.cardTitle}>{t('suggestions')}</Text>
          {guidance.tips.map((tip, idx) => (
            <Text key={idx} style={styles.cardText}>
              ✅ {tip}
            </Text>
          ))}
        </Animated.View>

        {forecast?.time?.length ? (
          <Animated.View entering={FadeIn.duration(740).delay(180)} layout={Layout.springify()} style={styles.card}>
            <Text style={styles.cardTitle}>{t('weeklyForecast')}</Text>
            {forecast.time.slice(0, 7).map((day, idx) => {
              const high = forecast.temperature_2m_max?.[idx];
              const low = forecast.temperature_2m_min?.[idx];
              const code = forecast.weathercode?.[idx];
              const condition = weatherCodeMap[code] ?? (t('forecastUnavailable') || "Forecast unavailable");
              return (
                <View key={day || idx} style={styles.row}>
                  <Text style={styles.rowDay}>{safeText(day, `${t('day') || 'Day'} ${idx + 1}`)}</Text>
                  <Text style={styles.rowMeta}>
                    {typeof high === "number" ? `${high}°` : "--"} / {typeof low === "number" ? `${low}°` : "--"} ·{" "}
                    {condition}
                  </Text>
                </View>
              );
            })}
          </Animated.View>
        ) : (
          <Animated.View entering={FadeIn.duration(740).delay(180)} layout={Layout.springify()} style={styles.card}>
            <Text style={styles.cardTitle}>{t('weeklyForecast')}</Text>
            <Text style={styles.cardText}>{t('forecastDetails') || 'Forecast details will appear when internet is available.'}</Text>
          </Animated.View>
        )}

        <TouchableOpacity style={styles.refreshButton} onPress={loadWeather}>
          <Text style={styles.refreshText}>{t('refresh')}</Text>
        </TouchableOpacity>
      </ScrollView>
    </LinearGradient>
  );
}

const { width, height } = Dimensions.get('window');
const isWeb = Platform.OS === 'web';
const isDesktop = isWeb && width > 1024;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: isWeb ? (isDesktop ? 48 : 32) : 20,
    backgroundColor: "#e3f2fd",
    ...(isWeb && {
      maxWidth: isDesktop ? 1200 : '100%',
      marginHorizontal: isDesktop ? 'auto' : 0,
    }),
  },
  scroll: {
    paddingBottom: 22,
  },
  title: {
    fontSize: isWeb ? (isDesktop ? 36 : 32) : 28,
    fontWeight: "bold",
    color: "#063970",
    textAlign: "center",
    marginTop: isWeb ? (isDesktop ? 48 : 40) : 40,
  },
  subtitle: {
    fontSize: isWeb ? (isDesktop ? 18 : 16) : 16,
    color: "#085a9c",
    textAlign: "center",
    marginBottom: isWeb ? (isDesktop ? 28 : 24) : 20,
  },
  indicator: {
    marginTop: 30,
  },
  messageBox: {
    marginVertical: 18,
    padding: 18,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.95)",
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 5,
  },
  error: {
    fontSize: 16,
    fontWeight: "700",
    color: "#b00020",
  },
  message: {
    marginTop: 10,
    color: "#333",
  },
  card: {
    backgroundColor: "rgba(255,255,255,0.95)",
    padding: isWeb ? (isDesktop ? 24 : 20) : 20,
    borderRadius: 20,
    marginTop: isWeb ? (isDesktop ? 24 : 20) : 18,
    shadowColor: "#000",
    shadowOpacity: 0.14,
    shadowRadius: 12,
    elevation: 7,
    ...(isWeb && {
      maxWidth: isDesktop ? 600 : '100%',
      marginHorizontal: isDesktop ? 'auto' : 0,
    }),
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 12,
    color: "#204e7a",
  },
  cardText: {
    fontSize: 16,
    color: "#2d4f76",
    marginBottom: 8,
  },
  smallText: {
    marginTop: 6,
    fontSize: 12,
    color: "#345a7f",
    fontWeight: "600",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.06)",
  },
  rowDay: {
    fontSize: 13,
    color: "#204e7a",
    fontWeight: "800",
    marginRight: 10,
    flex: 0.42,
  },
  rowMeta: {
    fontSize: 13,
    color: "#2d4f76",
    fontWeight: "600",
    flex: 0.58,
    textAlign: "right",
  },
  refreshButton: {
    marginTop: isWeb ? (isDesktop ? 32 : 28) : 26,
    paddingVertical: isWeb ? (isDesktop ? 16 : 15) : 14,
    paddingHorizontal: isWeb ? (isDesktop ? 24 : 20) : 16,
    borderRadius: 14,
    backgroundColor: "#1a73e8",
    alignItems: "center",
    ...(isWeb && {
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      ':hover': {
        backgroundColor: '#1557b0',
        transform: 'translateY(-1px)',
      },
    }),
  },
  refreshText: {
    fontSize: isWeb ? (isDesktop ? 18 : 16) : 16,
    fontWeight: "700",
    color: "#fff",
  },
});