import { apiRequest } from "@/lib/api";

export async function login({ email, password, role = "admin" }) {
  const data = await apiRequest("/auth/login", {
    method: "POST",
    body: { email, password, role },
  });
  return data.data.user;
}

export async function logout() {
  try {
    await apiRequest("/auth/logout", {
      method: "POST",
    });
  } catch {
    // ignore
  }
}

export async function fetchCurrentUser() {
  const data = await apiRequest("/auth/me");
  return data.data.user;
}
