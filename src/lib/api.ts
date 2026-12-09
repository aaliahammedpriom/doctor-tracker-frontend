const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("dt_token");
}

export function setToken(token: string): void {
  if (typeof window !== "undefined") {
    localStorage.setItem("dt_token", token);
    document.cookie = `dt_token=${token}; path=/; max-age=604800; SameSite=Lax`;
  }
}

export function clearToken(): void {
  if (typeof window !== "undefined") {
    localStorage.removeItem("dt_token");
    document.cookie = "dt_token=; path=/; max-age=0; SameSite=Lax";
  }
}

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
    credentials: "include",
  });

  const json = await res.json().catch(() => ({ success: false, message: "Invalid server response" }));

  if (!res.ok || !json.success) {
    if (res.status === 401 && typeof window !== "undefined" && !path.includes("/auth/login")) {
      clearToken();
      window.location.href = "/login";
    }
    throw new Error(json.message || `Request failed with status ${res.status}`);
  }

  return json.data as T;
}

