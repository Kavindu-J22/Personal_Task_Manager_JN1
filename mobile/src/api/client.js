import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// NOTE: When running on physical Android device, 'localhost' doesn't work.
// Use your machine's local IP (e.g., 192.168.x.x) or '10.0.2.2' for emulator.
const API_URL = Platform.OS === 'android' ? 'http://10.0.2.2:5000/api' : 'http://localhost:5000/api';

const client = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ─── Add Request Interceptor: Attach Token ──────────────────────────────────
client.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('userToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ─── Add Response Interceptor: Error Handling ───────────────────────────────
client.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message || 'Something went wrong';
    console.log('API Error:', message);
    return Promise.reject(message);
  }
);

export default client;
