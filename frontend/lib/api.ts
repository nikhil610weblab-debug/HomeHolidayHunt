export const API_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:5000/api";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  let data: any = null;
  try {
    data = await res.json();
  } catch {
    // no body
  }

  if (!res.ok || data?.success === false) {
    throw new ApiError(data?.error || `Request failed (${res.status})`, res.status);
  }

  return data as T;
}

export type ApiUser = {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  address?: string | null;
  role: "viewer" | "homeowner" | "admin";
  xp: number;
  authProvider: string;
};

export type AuthResponse = { success: true; token: string; user: ApiUser };

export function registerRequest(payload: {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  phone?: string;
  address?: string;
  role: "viewer" | "homeowner";
}) {
  return request<AuthResponse>("/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function loginRequest(payload: { email: string; password: string }) {
  return request<AuthResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function googleAuthRequest(payload: { credential: string; role?: "viewer" | "homeowner" }) {
  return request<AuthResponse>("/auth/google", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function meRequest(token: string) {
  return request<{ success: true; user: ApiUser }>("/auth/me", {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export type ApiNomination = {
  id: string;
  address: string;
  lat?: number | null;
  lng?: number | null;
  notes?: string | null;
  photoUrl?: string | null;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
  nominator?: { id: string; name: string; email: string } | null;
  reviewer?: { id: string; name: string } | null;
  home?: { id: string; slug: string } | null;
};

export function createNominationRequest(
  token: string,
  payload: { address: string; lat?: number; lng?: number; notes?: string; photoUrl?: string }
) {
  return request<{ success: true; nomination: ApiNomination; xpAwarded: number }>(
    "/nominations",
    {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    }
  );
}

// Admin moderation queue.
export function listNominationsRequest(
  token: string,
  status?: "pending" | "approved" | "rejected"
) {
  const qs = status ? `?status=${status}` : "";
  return request<{ success: true; nominations: ApiNomination[] }>(`/nominations${qs}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export function reviewNominationRequest(
  token: string,
  id: string,
  payload:
    | { status: "rejected" }
    | {
        status: "approved";
        city: string;
        state: string;
        title?: string;
        description?: string;
        eventId?: string;
      }
) {
  return request<{ success: true; nomination: ApiNomination; home?: ApiHome }>(
    `/nominations/${id}`,
    {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    }
  );
}

export type ApiHome = {
  id: string;
  address: string;
  city: string;
  state: string;
  lat: number;
  lng: number;
  title?: string | null;
  description?: string | null;
  photoUrl?: string | null;
  isActive: boolean;
  ratingAvg: number;
  ratingCount: number;
  slug: string;
  ownerId?: string | null;
  eventId?: string | null;
};

export function listHomesRequest(city?: string) {
  const qs = city ? `?city=${encodeURIComponent(city)}` : "";
  return request<{ success: true; homes: ApiHome[] }>(`/homes${qs}`);
}

export function getHomeBySlugRequest(slug: string) {
  return request<{ success: true; home: ApiHome }>(`/homes/slug/${encodeURIComponent(slug)}`);
}

export function listMyHomesRequest(token: string) {
  return request<{ success: true; homes: ApiHome[] }>("/homes/mine", {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export function createHomeRequest(
  token: string,
  payload: {
    address: string;
    city: string;
    state: string;
    lat: number;
    lng: number;
    title?: string;
    description?: string;
    photoUrl?: string;
    eventId?: string;
  }
) {
  return request<{ success: true; home: ApiHome }>("/homes", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  });
}

export type ApiMessage = {
  id: string;
  homeId: string;
  authorId?: string | null;
  authorName: string;
  body: string;
  rating?: number | null;
  createdAt: string;
};

export function listMessagesRequest(homeId: string) {
  return request<{ success: true; messages: ApiMessage[] }>(
    `/messages?homeId=${encodeURIComponent(homeId)}`
  );
}

export function createMessageRequest(
  payload: { homeId: string; body: string; authorName?: string; rating?: number },
  token?: string
) {
  return request<{ success: true; message: ApiMessage }>("/messages", {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    body: JSON.stringify(payload),
  });
}

export type ApiEvent = {
  id: string;
  name: string;
  slug: string;
  icon: string;
  startDate: string;
  endDate: string;
  status: "active" | "upcoming" | "ended";
  coverUrl?: string | null;
};

export function listEventsRequest() {
  return request<{ success: true; events: ApiEvent[] }>("/events");
}

export function createEventRequest(
  token: string,
  payload: { name: string; icon?: string; startDate: string; endDate: string; status?: ApiEvent["status"]; coverUrl?: string }
) {
  return request<{ success: true; event: ApiEvent }>("/events", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  });
}

export function updateEventRequest(
  token: string,
  id: string,
  payload: Partial<{ name: string; icon: string; startDate: string; endDate: string; status: ApiEvent["status"]; coverUrl: string }>
) {
  return request<{ success: true; event: ApiEvent }>(`/events/${id}`, {
    method: "PATCH",
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  });
}

export function activateEventRequest(token: string, id: string) {
  return request<{ success: true; event: ApiEvent }>(`/events/${id}/activate`, {
    method: "PATCH",
    headers: { Authorization: `Bearer ${token}` },
  });
}

export type ApiSponsor = {
  id: string;
  name: string;
  logoUrl?: string | null;
  url?: string | null;
  tier: "local" | "gold" | "platinum";
};

export function listSponsorsRequest() {
  return request<{ success: true; sponsors: ApiSponsor[] }>("/sponsors");
}

export type ApiAlert = {
  id: string;
  title: string;
  body: string;
  eventId?: string | null;
  createdAt: string;
};

export function listAlertsRequest() {
  return request<{ success: true; alerts: ApiAlert[] }>("/alerts");
}