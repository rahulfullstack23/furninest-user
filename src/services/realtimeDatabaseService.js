import { REALTIME_DATABASE_URL, requireRealtimeDatabaseConfig } from "../config/firebase";

function encodePath(path) {
  return path.split("/").filter(Boolean).map(encodeURIComponent).join("/");
}

async function request(path, { method = "GET", token, body, query = {} } = {}) {
  requireRealtimeDatabaseConfig();
  const url = new URL(`${REALTIME_DATABASE_URL}/${encodePath(path)}.json`);
  if (token) url.searchParams.set("auth", token);
  Object.entries(query).forEach(([key, value]) => url.searchParams.set(key, value));

  const response = await fetch(url, {
    method,
    headers: body ? { "Content-Type": "application/json" } : {},
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const data = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) {
    const message = typeof data === "string" ? data : data?.error;
    throw new Error(message || `Realtime Database request failed (${response.status}).`);
  }
  return data;
}

function recordWithId(id, value) {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return { ...value, id };
  }
  return { id, value };
}

export async function listCollection(collection, token) {
  const data = await request(collection, { token });
  if (!data || typeof data !== "object") return [];
  return Object.entries(data).map(([id, value]) => recordWithId(id, value));
}

export async function getDocument(path, token) {
  const data = await request(path, { token });
  if (data == null) return null;
  return recordWithId(path.split("/").pop(), data);
}

export async function createDocument(collection, values, token, documentId) {
  if (documentId) {
    await request(`${collection}/${documentId}`, {
      method: "PUT",
      token,
      body: values,
    });
    return { ...values, id: documentId };
  }

  const data = await request(collection, { method: "POST", token, body: values });
  if (!data?.name) {
    throw new Error("Realtime Database did not return the new record key.");
  }
  return { ...values, id: data.name };
}

export async function setDocument(path, values, token) {
  const data = await request(path, { method: "PATCH", token, body: values });
  return recordWithId(path.split("/").pop(), data || values);
}

export async function deleteDocument(path, token) {
  await request(path, { method: "DELETE", token });
}

export async function listUserAddresses(uid, token) {
  return listCollection(`users/${uid}/addresses`, token);
}

export async function saveUserAddress(uid, address, token) {
  return createDocument(`users/${uid}/addresses`, {
    ...address,
    createdAt: new Date().toISOString(),
  }, token);
}

export async function createOrder(order, token) {
  return createDocument("orders", order, token);
}

export async function listUserOrders(uid, token) {
  const data = await request("orders", {
    token,
    query: {
      orderBy: JSON.stringify("userId"),
      equalTo: JSON.stringify(uid),
    },
  });
  return Object.entries(data || {})
    .map(([id, order]) => recordWithId(id, order))
    .sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
}
