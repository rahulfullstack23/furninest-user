import { API_KEY, AUTH_URL, TOKEN_URL, requireAuthConfig } from "../config/firebase";

async function authRequest(endpoint, body, base = AUTH_URL) {
  requireAuthConfig();
  const response = await fetch(`${base}/${endpoint}?key=${API_KEY}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await response.json();
  if (!response.ok) {
    const messages = {
      EMAIL_EXISTS: "This email is already registered.",
      INVALID_EMAIL: "Please enter a valid email address.",
      WEAK_PASSWORD: "Password should be at least 6 characters.",
      EMAIL_NOT_FOUND: "No account found with this email.",
      INVALID_PASSWORD: "Incorrect password.",
      INVALID_LOGIN_CREDENTIALS: "Email or password is incorrect.",
      USER_DISABLED: "This account has been disabled.",
      TOO_MANY_ATTEMPTS_TRY_LATER: "Too many attempts. Please try again later.",
    };
    throw new Error(messages[data.error?.message] || data.error?.message || "Authentication failed.");
  }
  return data;
}

export const registerWithEmail = (name, email, password) =>
  authRequest("accounts:signUp", {
    email, password, returnSecureToken: true, displayName: name,
  });

export const loginWithEmail = (email, password) =>
  authRequest("accounts:signInWithPassword", {
    email, password, returnSecureToken: true,
  });

export async function refreshIdToken(refreshToken) {
  const response = await fetch(`${TOKEN_URL}/token?key=${API_KEY}`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: refreshToken,
    }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error?.message || "Session expired. Please log in again.");
  return data;
}
