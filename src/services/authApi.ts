import { type UserProfile, type UserProfilePatchPayload } from "../types/user";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

function getAuthHeaders(): Record<string, string> {
  const token = localStorage.getItem("job_tracker_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function parseErrorDetail(response: Response, fallback: string): Promise<string> {
  try {
    const errorData = await response.json();
    if (typeof errorData?.detail === "string") return errorData.detail;
    if (Array.isArray(errorData?.detail) && errorData.detail[0]?.msg) {
      return errorData.detail[0].msg;
    }
  } catch {
    // Ignore non-JSON error responses
  }
  return fallback;
}

export async function loginApi(email: string, password: string): Promise<string> {
  const formData = new URLSearchParams();
  formData.append("username", email);
  formData.append("password", password);

  const response = await fetch(`${API_URL}/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: formData.toString(),
  });

  if (!response.ok) {
    throw new Error(await parseErrorDetail(response, "Email o contraseña incorrectos"));
  }

  const data = await response.json();
  return data.access_token;
}

export async function registerApi(email: string, password: string): Promise<void> {
  const response = await fetch(`${API_URL}/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    throw new Error(await parseErrorDetail(response, "No se pudo registrar el usuario"));
  }
}

export async function fetchProfile(): Promise<UserProfile> {
  const response = await fetch(`${API_URL}/users/me`, {
    headers: {
      ...getAuthHeaders(),
    },
  });

  if (response.status === 401) {
    throw new Error("SESSION_EXPIRED");
  }
  if (!response.ok) {
    throw new Error(await parseErrorDetail(response, "Failed to load user profile"));
  }

  return response.json();
}

export async function updateProfile(payload: UserProfilePatchPayload): Promise<UserProfile> {
  const response = await fetch(`${API_URL}/users/me`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaders(),
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const detail = await parseErrorDetail(response, "Failed to update profile");
    if (response.status === 401 && detail === "Could not validate credentials") {
      throw new Error("SESSION_EXPIRED");
    }
    throw new Error(detail);
  }

  return response.json();
}

export async function deleteAccount(): Promise<void> {
  const response = await fetch(`${API_URL}/users/me`, {
    method: "DELETE",
    headers: {
      ...getAuthHeaders(),
    },
  });

  if (response.status === 401) {
    throw new Error("SESSION_EXPIRED");
  }
  if (!response.ok) {
    throw new Error(await parseErrorDetail(response, "Failed to delete account"));
  }
}
