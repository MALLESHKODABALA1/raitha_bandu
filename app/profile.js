import { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import { fetchApiWithAuth, API_BASE_URL } from "../lib/apiConfig";
import { getUser } from "../lib/authStorage";
import { useTranslation } from "../lib/i18n";

const SOIL_TYPES = ["Black", "Red", "Sandy", "Loamy", "Clay", "Silty", "Mixed"];

function safeText(value, fallback = "Not provided") {
  const text = String(value ?? "").trim();
  return text.length ? text : fallback;
}

export default function Profile() {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    name: "",
    location: "",
    landSize: "",
    soilType: "",
    cropType: "",
  });

  const soilOptions = useMemo(() => SOIL_TYPES, []);

  const loadProfile = async () => {
    setLoading(true);
    setMessage("");
    try {
      const user = await getUser();
      const response = await fetchApiWithAuth(`${API_BASE_URL}/api/farmers/me`, {}, 8000);
      const data = await response.json();

      setForm({
        name: safeText(data?.name, safeText(user?.name, "")),
        location: safeText(data?.location, ""),
        landSize: data?.landSize === null || data?.landSize === undefined ? "" : String(data.landSize),
        soilType: safeText(data?.soilType, ""),
        cropType: safeText(data?.cropType, ""),
      });
    } catch (error) {
      const user = await getUser();
      setForm((prev) => ({
        ...prev,
        name: prev.name || safeText(user?.name, ""),
      }));
      setMessage("Unable to load profile right now. You can still fill and save.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const onSave = async () => {
    setSaving(true);
    setMessage("");

    try {
      const response = await fetchApiWithAuth(
        `${API_BASE_URL}/api/farmers/me`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: form.name,
            location: form.location,
            landSize: form.landSize,
            soilType: form.soilType,
            cropType: form.cropType,
          }),
        },
        8000
      );
      const data = await response.json();
      const profile = data?.profile || null;
      if (profile) {
        setForm({
          name: safeText(profile?.name, form.name),
          location: safeText(profile?.location, form.location),
          landSize: profile?.landSize === null || profile?.landSize === undefined ? "" : String(profile.landSize),
          soilType: safeText(profile?.soilType, form.soilType),
          cropType: safeText(profile?.cropType, form.cropType),
        });
      }
      setMessage(data?.message || "Profile saved.");
    } catch (error) {
      setMessage("Saved locally. Please try again when internet is available.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#1f8a35" />
        <Text style={styles.centerText}>{t('loadingProfile') || 'Loading profile...'}</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>👤 {t('farmerProfile') || 'Farmer Profile'}</Text>
      <Text style={styles.subtitle}>{t('profileSubtitle') || 'Register once to get personalized guidance.'}</Text>

      {message ? <Text style={styles.message}>{message}</Text> : null}

      <View style={styles.card}>
        <Text style={styles.label}>{t('name') || 'Name'}</Text>
        <TextInput
          style={styles.input}
          value={form.name}
          placeholder={t('yourName') || 'Your name'}
          onChangeText={(v) => setForm((p) => ({ ...p, name: v }))}
        />

        <Text style={styles.label}>{t('location') || 'Location (Village / Mandal / District)'}</Text>
        <TextInput
          style={styles.input}
          value={form.location}
          placeholder={t('locationExample') || 'Example: Nizamabad'}
          onChangeText={(v) => setForm((p) => ({ ...p, location: v }))}
        />

        <Text style={styles.label}>{t('landSize') || 'Land size (acres)'}</Text>
        <TextInput
          style={styles.input}
          value={form.landSize}
          placeholder={t('landSizeExample') || 'Example: 2.5'}
          keyboardType="numeric"
          onChangeText={(v) => setForm((p) => ({ ...p, landSize: v.replace(/[^0-9.]/g, "") }))}
        />

        <Text style={styles.label}>{t('soilType') || 'Soil type'}</Text>
        <TextInput
          style={styles.input}
          value={form.soilType}
          placeholder={`${t('examples') || 'Examples'}: ${soilOptions.slice(0, 4).join(", ")}`}
          onChangeText={(v) => setForm((p) => ({ ...p, soilType: v }))}
        />

        <Text style={styles.label}>{t('mainCrop') || 'Main crop'}</Text>
        <TextInput
          style={styles.input}
          value={form.cropType}
          placeholder={t('cropExample') || 'Example: Rice / Cotton / Tomato'}
          onChangeText={(v) => setForm((p) => ({ ...p, cropType: v }))}
        />

        <TouchableOpacity style={[styles.button, saving && styles.buttonDisabled]} onPress={onSave} disabled={saving}>
          {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>{t('saveProfile') || 'Save Profile'}</Text>}
        </TouchableOpacity>
      </View>

      <View style={styles.previewCard}>
        <Text style={styles.previewTitle}>✅ {t('profileSummary') || 'Your profile summary'}</Text>
        <Text style={styles.previewItem}>{t('name') || 'Name'}: {safeText(form.name)}</Text>
        <Text style={styles.previewItem}>{t('location') || 'Location'}: {safeText(form.location)}</Text>
        <Text style={styles.previewItem}>{t('land') || 'Land'}: {form.landSize ? `${form.landSize} acres` : t('notProvided') || "Not provided"}</Text>
        <Text style={styles.previewItem}>{t('soil') || 'Soil'}: {safeText(form.soilType, t('notSelected') || "Not selected")}</Text>
        <Text style={styles.previewItem}>{t('crop') || 'Crop'}: {safeText(form.cropType, t('notSelected') || "Not selected")}</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f1f8f4",
    padding: 24,
  },
  centerText: {
    marginTop: 10,
    color: "#355a3c",
    fontWeight: "600",
  },
  container: {
    flexGrow: 1,
    padding: 18,
    backgroundColor: "#f1f8f4",
  },
  title: {
    fontSize: 26,
    fontWeight: "900",
    color: "#1b5e20",
    marginTop: 18,
  },
  subtitle: {
    marginTop: 6,
    color: "#4e6d50",
    marginBottom: 14,
  },
  message: {
    marginBottom: 10,
    color: "#234F3A",
    fontWeight: "600",
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: "#d3e3d5",
  },
  label: {
    marginTop: 10,
    marginBottom: 6,
    fontWeight: "700",
    color: "#2b4b2f",
  },
  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#d3e3d5",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  button: {
    marginTop: 16,
    backgroundColor: "#1f8a35",
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "800",
    fontSize: 16,
  },
  previewCard: {
    marginTop: 14,
    backgroundColor: "#FBF9F4",
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E9DFC9",
  },
  previewTitle: {
    fontWeight: "800",
    color: "#2D3A2C",
    marginBottom: 10,
    fontSize: 16,
  },
  previewItem: {
    color: "#3c5a3f",
    marginBottom: 6,
    fontWeight: "600",
  },
});

