import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Platform,
  Dimensions,
} from "react-native";
import { Link, useRouter } from "expo-router";
import { API_BASE_URL, fetchApi } from "../lib/apiConfig";
import { useTranslation } from "../lib/i18n";

export default function RegisterScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const onRegister = async () => {
    if (!name.trim() || !email.trim() || !password.trim()) {
      setError(t('fillAllFields') || "Please fill all fields.");
      return;
    }

    if (!validateEmail(email.trim())) {
      setError(t('validEmailRequired') || "Please enter a valid email address.");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetchApi(`${API_BASE_URL}/api/auth/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password,
        }),
      });

      const data = await response.json();
      setSuccess(data.message || t('registrationSuccess') || "Registration successful. Please login.");
      setTimeout(() => {
        router.replace("/login");
      }, 800);
    } catch (e) {
      setError(e.message || t('registrationError') || "Unable to register.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{t('createAccount') || 'Create Account'}</Text>
      <Text style={styles.subtitle}>{t('registerSubtitle') || 'Register to use the app'}</Text>

      <TextInput
        style={styles.input}
        placeholder={t('fullName') || 'Full Name'}
        value={name}
        onChangeText={setName}
      />

      <TextInput
        style={styles.input}
        placeholder={t('email') || 'Email'}
        keyboardType="email-address"
        autoCapitalize="none"
        value={email}
        onChangeText={setEmail}
      />

      <TextInput
        style={styles.input}
        placeholder={t('password') || 'Password'}
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}
      {success ? <Text style={styles.success}>{success}</Text> : null}

      <TouchableOpacity style={styles.button} onPress={onRegister} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>{t('register') || 'Register'}</Text>}
      </TouchableOpacity>

      <Text style={styles.footerText}>
        {t('alreadyRegistered') || 'Already registered'}? <Link href="/login" style={styles.link}>{t('login') || 'Login'}</Link>
      </Text>
    </View>
  );
}

const { width, height } = Dimensions.get('window');
const isWeb = Platform.OS === 'web';
const isDesktop = isWeb && width > 768;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: isWeb ? (isDesktop ? 48 : 32) : 24,
    backgroundColor: "#f1f8f4",
    ...(isWeb && {
      maxWidth: isDesktop ? 480 : '100%',
      marginHorizontal: isDesktop ? 'auto' : 0,
      minHeight: isDesktop ? '100vh' : 'auto',
    }),
  },
  title: {
    fontSize: isWeb ? (isDesktop ? 36 : 32) : 30,
    fontWeight: "800",
    color: "#1b5e20",
    textAlign: "center",
    marginBottom: isWeb ? 12 : 8,
  },
  subtitle: {
    marginTop: 4,
    marginBottom: isWeb ? 32 : 24,
    color: "#4e6d50",
    textAlign: "center",
    fontSize: isWeb ? (isDesktop ? 18 : 16) : 15,
  },
  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#d3e3d5",
    borderRadius: 12,
    paddingHorizontal: isWeb ? 16 : 14,
    paddingVertical: isWeb ? 14 : 12,
    marginBottom: isWeb ? 16 : 12,
    fontSize: isWeb ? (isDesktop ? 16 : 15) : 14,
    ...(isWeb && {
      transition: 'border-color 0.2s ease',
      ':hover': {
        borderColor: '#1f8a35',
      },
      ':focus': {
        borderColor: '#1f8a35',
        borderWidth: 2,
      },
    }),
  },
  button: {
    backgroundColor: "#1f8a35",
    borderRadius: 12,
    paddingVertical: isWeb ? 16 : 14,
    alignItems: "center",
    marginTop: isWeb ? 12 : 6,
    ...(isWeb && {
      transition: 'all 0.2s ease',
      cursor: 'pointer',
      ':hover': {
        backgroundColor: '#1a742e',
        transform: 'translateY(-1px)',
        boxShadow: '0 4px 12px rgba(31, 138, 53, 0.3)',
      },
      ':active': {
        transform: 'translateY(0)',
      },
    }),
  },
  buttonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: isWeb ? (isDesktop ? 18 : 16) : 16,
  },
  error: {
    color: "#b00020",
    marginBottom: isWeb ? 12 : 8,
    fontSize: isWeb ? (isDesktop ? 15 : 14) : 13,
    textAlign: "center",
  },
  success: {
    color: "#1f8a35",
    marginBottom: isWeb ? 12 : 8,
    fontWeight: "600",
    fontSize: isWeb ? (isDesktop ? 15 : 14) : 13,
    textAlign: "center",
  },
  footerText: {
    marginTop: isWeb ? 24 : 16,
    color: "#3c5a3f",
    textAlign: "center",
    fontSize: isWeb ? (isDesktop ? 16 : 15) : 14,
  },
  link: {
    color: "#1f8a35",
    fontWeight: "700",
    ...(isWeb && {
      textDecoration: 'underline',
      ':hover': {
        color: '#1a742e',
      },
    }),
  },
});
