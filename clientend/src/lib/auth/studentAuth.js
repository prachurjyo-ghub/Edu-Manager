import { apiRequest } from "@/lib/api";

export async function login({ email, password }) {
  const data = await apiRequest("/auth/student/login", {
    method: "POST",
    body: { email, password },
  });
  return data.data.user;
}

export async function logout() {
  try {
    await apiRequest("/auth/student/logout", {
      method: "POST",
    });
  } catch {
    // ignore
  }
}

export async function fetchCurrentUser() {
  const data = await apiRequest("/auth/student/me");
  return data.data.user;
}
