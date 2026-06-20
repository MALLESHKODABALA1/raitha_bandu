import { useEffect, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, FlatList, TextInput } from "react-native";
import { API_BASE_URL, fetchApi } from "../lib/apiConfig";
import { getUser } from "../lib/authStorage";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useTranslation } from "../lib/i18n";

const REMINDERS_KEY = "farm_reminders_v1";

function safeText(value, fallback = "") {
  const text = String(value ?? "").trim();
  return text.length ? text : fallback;
}

function nowIso() {
  return new Date().toISOString();
}

export default function Notifications() {
  const { t } = useTranslation();
  const [items, setItems] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [message, setMessage] = useState("");

  const [newReminder, setNewReminder] = useState({
    title: t('irrigation') || "Irrigation",
    dueDate: "",
    notes: "",
  });

  const loadReminders = async () => {
    try {
      const raw = await AsyncStorage.getItem(REMINDERS_KEY);
      const data = raw ? JSON.parse(raw) : [];
      setReminders(Array.isArray(data) ? data : []);
    } catch {
      setReminders([]);
    }
  };

  const saveReminders = async (next) => {
    setReminders(next);
    try {
      await AsyncStorage.setItem(REMINDERS_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const loadNotifications = async () => {
    setMessage("");
    try {
      const user = await getUser();
      const res = await fetchApi(`${API_BASE_URL}/api/notifications?userId=${encodeURIComponent(user?.id || "")}`, {}, 8000);
      const data = await res.json();
      setItems(Array.isArray(data) ? data : []);
    } catch {
      setItems([]);
      setMessage("Unable to load live notifications. Your reminders are still available.");
    }
  };

  useEffect(() => {
    loadNotifications();
    loadReminders();
  }, []);

  const addQuickNotification = async (type, title, messageText) => {
    try {
      const user = await getUser();
      await fetchApi(
        `${API_BASE_URL}/api/notifications`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId: user?.id || null,
            type,
            title,
            message: messageText,
            data: { source: "mobile", at: nowIso() },
          }),
        },
        8000
      );
      await loadNotifications();
    } catch {
      setMessage("Saved a local reminder instead of notification (offline).");
    }
  };

  const addReminder = async () => {
    const title = safeText(newReminder.title, "Reminder");
    const dueDate = safeText(newReminder.dueDate, "");
    const notes = safeText(newReminder.notes, "");
    const next = [
      {
        id: `${Date.now()}`,
        title,
        dueDate,
        notes,
        createdAt: nowIso(),
        done: false,
      },
      ...reminders,
    ];
    await saveReminders(next);
    setNewReminder({ title: "Irrigation", dueDate: "", notes: "" });
    setMessage("Reminder added.");
    addQuickNotification("reminder", "New reminder added", `${title}${dueDate ? ` on ${dueDate}` : ""}`);
  };

  const toggleDone = async (id) => {
    const next = reminders.map((r) => (r.id === id ? { ...r, done: !r.done } : r));
    await saveReminders(next);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🔔 Notifications & Reminders</Text>
      {message ? <Text style={styles.message}>{message}</Text> : null}

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Add Reminder</Text>
        <TextInput
          style={styles.input}
          value={newReminder.title}
          onChangeText={(v) => setNewReminder((p) => ({ ...p, title: v }))}
          placeholder="Irrigation / Fertilization / Harvesting"
        />
        <TextInput
          style={styles.input}
          value={newReminder.dueDate}
          onChangeText={(v) => setNewReminder((p) => ({ ...p, dueDate: v }))}
          placeholder="Due date (optional) e.g., 2026-04-30"
        />
        <TextInput
          style={styles.input}
          value={newReminder.notes}
          onChangeText={(v) => setNewReminder((p) => ({ ...p, notes: v }))}
          placeholder="Notes (optional)"
        />

        <TouchableOpacity style={styles.button} onPress={addReminder}>
          <Text style={styles.buttonText}>Add Reminder</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.listHeader}>
        <Text style={styles.sectionTitle}>Your Reminders</Text>
        <TouchableOpacity onPress={loadReminders}>
          <Text style={styles.link}>Refresh</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={reminders}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={<Text style={styles.empty}>No reminders yet. Add one above.</Text>}
        renderItem={({ item }) => (
          <TouchableOpacity style={[styles.reminder, item.done && styles.reminderDone]} onPress={() => toggleDone(item.id)}>
            <Text style={styles.reminderTitle}>
              {item.done ? "✅ " : "🕒 "}
              {safeText(item.title, "Reminder")}
            </Text>
            {item.dueDate ? <Text style={styles.reminderMeta}>Due: {item.dueDate}</Text> : null}
            {item.notes ? <Text style={styles.reminderMeta}>{item.notes}</Text> : null}
          </TouchableOpacity>
        )}
      />

      <View style={styles.listHeader}>
        <Text style={styles.sectionTitle}>Live Notifications</Text>
        <TouchableOpacity onPress={loadNotifications}>
          <Text style={styles.link}>Refresh</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={items}
        keyExtractor={(item, index) => String(item._id || item.id || index)}
        ListEmptyComponent={<Text style={styles.empty}>No notifications yet.</Text>}
        renderItem={({ item }) => (
          <View style={styles.notification}>
            <Text style={styles.notificationTitle}>{safeText(item.title, "Update")}</Text>
            <Text style={styles.notificationMeta}>{safeText(item.message, "")}</Text>
            <Text style={styles.notificationMetaSmall}>{safeText(item.type, "system")}</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 18, backgroundColor: "#fff7ed" },
  title: { fontSize: 22, fontWeight: "900", color: "#7c2d12", marginTop: 16, marginBottom: 8 },
  message: { color: "#7c2d12", fontWeight: "600", marginBottom: 10 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: "#fed7aa",
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 16, fontWeight: "900", color: "#7c2d12" },
  input: {
    marginTop: 10,
    borderWidth: 1,
    borderColor: "#fed7aa",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "#fff",
  },
  button: {
    marginTop: 12,
    backgroundColor: "#ea580c",
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
  },
  buttonText: { color: "#fff", fontWeight: "900" },
  listHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
    marginBottom: 8,
  },
  link: { color: "#ea580c", fontWeight: "900" },
  empty: { color: "#7c2d12", fontWeight: "600", marginBottom: 12 },
  reminder: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: "#fed7aa",
    marginBottom: 8,
  },
  reminderDone: { opacity: 0.7 },
  reminderTitle: { fontWeight: "900", color: "#7c2d12" },
  reminderMeta: { marginTop: 4, color: "#9a3412", fontWeight: "600" },
  notification: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: "#fde68a",
    marginBottom: 8,
  },
  notificationTitle: { fontWeight: "900", color: "#92400e" },
  notificationMeta: { marginTop: 4, color: "#92400e", fontWeight: "600" },
  notificationMetaSmall: { marginTop: 6, color: "#b45309", fontWeight: "700", fontSize: 12 },
});

