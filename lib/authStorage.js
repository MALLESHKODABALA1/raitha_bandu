import AsyncStorage from "@react-native-async-storage/async-storage";

const TOKEN_KEY = "auth_token";
const USER_KEY = "auth_user";

const memorySession = {
  token: null,
  user: null,
};

function useMemoryFallback(error) {
  console.warn("Auth storage fallback activated:", error?.message || error);
}

export async function saveSession(token, user) {
  memorySession.token = token || "";
  memorySession.user = user || null;

  try {
    await AsyncStorage.multiSet([
      [TOKEN_KEY, memorySession.token],
      [USER_KEY, JSON.stringify(memorySession.user)],
    ]);
  } catch (error) {
    useMemoryFallback(error);
  }
}

export async function getToken() {
  try {
    const token = await AsyncStorage.getItem(TOKEN_KEY);
    return token ?? memorySession.token;
  } catch (error) {
    useMemoryFallback(error);
    return memorySession.token;
  }
}

export async function getUser() {
  try {
    const raw = await AsyncStorage.getItem(USER_KEY);
    if (!raw) return memorySession.user;
    return JSON.parse(raw);
  } catch (error) {
    useMemoryFallback(error);
    return memorySession.user;
  }
}

export async function clearSession() {
  memorySession.token = null;
  memorySession.user = null;

  try {
    await AsyncStorage.multiRemove([TOKEN_KEY, USER_KEY]);
  } catch (error) {
    useMemoryFallback(error);
  }
}

export async function isLoggedIn() {
  const token = await getToken();
  return Boolean(token);
}
