import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

const PYTHON_PORT = 8000;
const SAVED_ADDRESS_KEY = 'math14.lab.apiUrl.2';

function automaticServerUrls() {
  if (Platform.OS === 'web') {
    if (typeof window === 'undefined') return [];
    const { hostname, origin } = window.location;
    if (['localhost', '127.0.0.1', '[::1]'].includes(hostname)) {
      return [`http://127.0.0.1:${PYTHON_PORT}`, origin];
    }
    return [origin, `http://${hostname}:${PYTHON_PORT}`];
  }

  const hostUri = Constants.expoConfig?.hostUri ?? Constants.expoGoConfig?.hostUri;
  const host = hostUri?.match(/^(\[[^\]]+\]|[^:/?#]+)/)?.[1];
  return host ? [`http://${host}:${PYTHON_PORT}`] : [];
}

async function isPythonServer(url: string) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2500);
  try {
    const response = await fetch(`${url}/api/health`, { signal: controller.signal });
    if (!response.ok) return false;
    const health = await response.json();
    return health?.ok === true && health.engine === 'Python';
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

export async function testPythonConnection() {
  const automatic = automaticServerUrls();
  for (const url of automatic) {
    if (await isPythonServer(url)) return url;
  }

  const saved = await AsyncStorage.getItem(SAVED_ADDRESS_KEY).catch(() => null);
  const savedUrl = saved?.trim().replace(/\/+$/, '');
  if (savedUrl && !automatic.includes(savedUrl) && await isPythonServer(savedUrl)) return savedUrl;

  throw new Error('Could not reach Python. Start the Python server on your computer and try again. On a phone, use the same Wi-Fi as your computer.');
}

export async function calculateRemote(activity: number, inputs: Record<string, string>) {
  const url = await testPythonConnection();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 30000);
  try {
    const response = await fetch(`${url}/api/calculate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ activity, inputs }),
      signal: controller.signal,
    });
    const payload = await response.json().catch(() => null);
    if (!response.ok || !payload?.ok) throw new Error(payload?.error || `Server error (${response.status})`);
    return payload.result;
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error('Python took too long to respond. Check that the server is running and try again.');
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}
