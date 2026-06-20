import { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, Platform, Dimensions } from "react-native";
import { useRouter } from "expo-router";
import { isLoggedIn } from "../lib/authStorage";

export default function Home() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const checkSession = async () => {
      const loggedIn = await isLoggedIn();
      if (loggedIn) {
        router.replace("/(tabs)");
        return;
      }
      setChecking(false);
    };

    checkSession();
  }, [router]);

  if (checking) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#1f8a35" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🌿 Raitha Bandu</Text>
      <Text style={styles.subtitle}>Please login or register to continue</Text>

      <TouchableOpacity
        onPress={() => router.push("/login")}
        style={styles.button}
      >
        <Text style={styles.link}>Login</Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => router.push("/register")}
        style={styles.button}
      >
        <Text style={styles.link}>Register</Text>
      </TouchableOpacity>
    </View>
  );
}

const { width, height } = Dimensions.get('window');
const isWeb = Platform.OS === 'web';
const isDesktop = isWeb && width > 768;

const styles = StyleSheet.create({
  loaderContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#eef7f1",
  },
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: isWeb ? (isDesktop ? 48 : 32) : 20,
    backgroundColor: "#eef7f1",
    ...(isWeb && {
      maxWidth: isDesktop ? 600 : '100%',
      marginHorizontal: isDesktop ? 'auto' : 0,
      minHeight: isDesktop ? '100vh' : 'auto',
    }),
  },

  title: {
    fontSize: isWeb ? (isDesktop ? 48 : 40) : 28,
    fontWeight: "bold",
    marginBottom: isWeb ? 20 : 10,
    color: "#247a3c",
    textAlign: "center",
  },

  subtitle: {
    fontSize: isWeb ? (isDesktop ? 20 : 18) : 15,
    color: "#3f5f44",
    marginBottom: isWeb ? 48 : 30,
    textAlign: "center",
  },

  button: {
    width: "100%",
    maxWidth: isDesktop ? 400 : 360,
    backgroundColor: "#ffffff",
    borderRadius: 14,
    paddingVertical: isWeb ? (isDesktop ? 20 : 18) : 16,
    paddingHorizontal: isWeb ? 24 : 20,
    marginBottom: isWeb ? 16 : 12,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 4,
    ...(isWeb && {
      transition: 'all 0.2s ease',
      cursor: 'pointer',
      ':hover': {
        transform: 'translateY(-2px)',
        shadowOpacity: 0.15,
        shadowRadius: 15,
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.12)',
      },
      ':active': {
        transform: 'translateY(0)',
      },
    }),
  },

  link: {
    fontSize: isWeb ? (isDesktop ? 20 : 18) : 18,
    color: "#1f5f2f",
    fontWeight: "700",
  },
});