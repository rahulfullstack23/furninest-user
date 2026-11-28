const API_KEY = import.meta.env.VITE_FIREBASE_API_KEY;
const DATABASE_URL = import.meta.env.VITE_FIREBASE_DATABASE_URL;

export const AUTH_URL = "https://identitytoolkit.googleapis.com/v1";
export const TOKEN_URL = "https://securetoken.googleapis.com/v1";
export const REALTIME_DATABASE_URL = DATABASE_URL?.replace(/\/+$/, "");

export function requireAuthConfig() {
  if (!API_KEY) {
    throw new Error("Firebase config missing. Add VITE_FIREBASE_API_KEY to .env, then restart Vite.");
  }
}

export function requireRealtimeDatabaseConfig() {
  if (!REALTIME_DATABASE_URL) {
    throw new Error("Realtime Database config missing. Add VITE_FIREBASE_DATABASE_URL to .env, then restart Vite.");
  }
}

export { API_KEY };
