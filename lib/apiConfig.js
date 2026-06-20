import { Platform } from "react-native";
import Constants from "expo-constants";

const HOST_IP = "192.168.29.170";
const DEFAULT_TIMEOUT_MS = 10000;

function getExpoLanHost() {
  const hostUri =
    Constants.expoConfig?.hostUri ||
    Constants.expoGoConfig?.debuggerHost ||
    Constants.manifest2?.extra?.expoGo?.debuggerHost ||
    "";

  if (!hostUri || typeof hostUri !== "string") {
    return null;
  }

  return hostUri.split(":")[0] || null;
}

const LAN_HOST = getExpoLanHost() || HOST_IP;

function uniqueHosts(hosts) {
  return [...new Set(hosts.filter(Boolean))];
}

export const API_HOSTS = Platform.select({
  ios: uniqueHosts([LAN_HOST, HOST_IP, "localhost", "127.0.0.1"]),
  android: uniqueHosts([LAN_HOST, HOST_IP, "10.0.2.2", "localhost", "127.0.0.1"]),
  web: uniqueHosts(["localhost", "127.0.0.1", LAN_HOST, HOST_IP]),
  default: uniqueHosts([LAN_HOST, HOST_IP, "localhost", "127.0.0.1"]),
});

export const API_BASE_URL = `http://${API_HOSTS[0]}:5000`;

function buildCandidateUrls(url) {
  const match = String(url).match(/^https?:\/\/[^/]+(\/.*)?$/i);
  const path = match ? match[1] || "/" : url;
  return API_HOSTS.map((host) => `http://${host}:5000${path}`);
}

export async function fetchApi(url, options = {}, timeout = DEFAULT_TIMEOUT_MS) {
  const candidates = buildCandidateUrls(url);
  let lastError = null;

  for (const candidateUrl of candidates) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);

    try {
      // Add language header if available
      const headers = new Headers(options.headers || {});
      
      // Try to get language from localStorage (web) or AsyncStorage (React Native)
      try {
        let language = 'en';
        if (typeof window !== 'undefined' && window.localStorage) {
          // Web environment
          language = window.localStorage.getItem('appLanguage') || 'en';
        } else {
          // React Native - we'll handle this in the component
          // Language will be passed as query parameter
        }
        headers.set('Accept-Language', language);
      } catch (e) {
        // Fallback to English if language detection fails
        headers.set('Accept-Language', 'en');
      }

      const response = await fetch(candidateUrl, { 
        ...options, 
        headers,
        signal: controller.signal 
      });
      clearTimeout(timer);
      if (!response.ok) {
        let backendMessage = "";
        try {
          const payload = await response.clone().json();
          backendMessage = payload?.message || payload?.error || "";
        } catch {
          try {
            backendMessage = await response.clone().text();
          } catch {
            backendMessage = "";
          }
        }
        const cleanMessage = String(backendMessage || "").trim();
        throw new Error(cleanMessage || `Server returned ${response.status}`);
      }
      return response;
    } catch (error) {
      clearTimeout(timer);
      lastError = error;
      const message = String(error?.message || "").toLowerCase();
      const isNetworkFetchFailure =
        error?.name === "TypeError" ||
        message.includes("failed to fetch") ||
        message.includes("network request failed");

      if (!isNetworkFetchFailure && error.name !== "AbortError") {
        throw error;
      }
    }
  }

  if (lastError?.name === "AbortError") {
    throw new Error(
      `Request timed out on all hosts (${API_HOSTS.join(", ")}). Check backend server, phone and PC network, and firewall.`
    );
  }

  throw lastError || new Error("Unable to reach the backend server.");
}

export async function fetchApiWithAuth(url, options = {}, timeout = DEFAULT_TIMEOUT_MS) {
  const { getToken } = await import("./authStorage");
  const token = await getToken();

  const headers = new Headers(options.headers || {});
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  return fetchApi(
    url,
    {
      ...options,
      headers,
    },
    timeout
  );
}
