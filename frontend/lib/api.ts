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
    credentials: "include",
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

export type AuthResponse = { success: true; csrfToken: string; user: ApiUser };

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
export function requestPasswordResetRequest(payload: { email: string }) {
  return request<{ success: true; message: string }>("/auth/request-password-reset", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function resetPasswordRequest(payload: { token: string; password: string; confirmPassword: string }) {
  return request<AuthResponse>("/auth/reset-password", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
// GET requests skip the CSRF check server-side, so this needs no token —
// the httpOnly auth cookie attaches automatically via credentials: "include".
export function meRequest() {
  return request<{ success: true; user: ApiUser; csrfToken: string | null }>("/auth/me");
}

export function logoutRequest(token: string) {
  return request<{ success: true }>("/auth/logout", {
    method: "POST",
    headers: { "X-CSRF-Token": token },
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
      headers: { "X-CSRF-Token": token },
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
    headers: { "X-CSRF-Token": token },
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
      headers: { "X-CSRF-Token": token },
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
  listingHours?: string | null;
  thankYouNote?: string | null;
  charityName?: string | null;
  charityLink?: string | null;
};

// ---------- Scan tracking ----------
export function trackScanRequest(payload: {
  slug?: string;
  homeId?: string;
  source?: "qr" | "link" | "other";
}) {
  return request<{ success: true; totalScans: number; deduped: boolean }>("/scans", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export type ApiHomeStats = {
  homeId: string;
  totalScans: number;
  scansToday: number;
  scansByDay: { date: string; count: number }[];
  totalMessages: number;
  ratingAvg: number;
  ratingCount: number;
  recentMessages: ApiMessage[];
};

export function getHomeStatsRequest(token: string, homeId: string) {
  return request<{ success: true; stats: ApiHomeStats }>(`/homes/${homeId}/stats`, {
    headers: { "X-CSRF-Token": token },
  });
}


export function listHomesRequest(
  city?: string,
  eventId?: string,
  extra?: { address?: string; unclaimed?: boolean }
) {
  const params = new URLSearchParams();
  if (city) params.set("city", city);
  if (eventId) params.set("eventId", eventId);
  if (extra?.address) params.set("address", extra.address);
  if (extra?.unclaimed) params.set("unclaimed", "true");
  const qs = params.toString() ? `?${params.toString()}` : "";
  return request<{ success: true; homes: ApiHome[] }>(`/homes${qs}`);
}

export function requestHomeClaimRequest(token: string, homeId: string) {
  return request<{ success: true; message: string }>(`/homes/${homeId}/claim/request`, {
    method: "POST",
    headers: { "X-CSRF-Token": token },
  });
}

export function verifyHomeClaimRequest(token: string, homeId: string, code: string) {
  return request<{ success: true; home: ApiHome }>(`/homes/${homeId}/claim/verify`, {
    method: "POST",
    headers: { "X-CSRF-Token": token },
    body: JSON.stringify({ code }),
  });
}

export function getHomeBySlugRequest(slug: string) {
  return request<{ success: true; home: ApiHome }>(`/homes/slug/${encodeURIComponent(slug)}`);
}

export function listMyHomesRequest(token: string) {
  return request<{ success: true; homes: ApiHome[] }>("/homes/mine", {
    headers: { "X-CSRF-Token": token },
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
    headers: { "X-CSRF-Token": token },
    body: JSON.stringify(payload),
  });
}
export function updateHomeRequest(
  token: string,
  id: string,
  payload: Partial<{
    title: string;
    description: string;
    photoUrl: string;
    listingHours: string;
    thankYouNote: string;
    charityName: string;
    charityLink: string;
  }>
) {
  return request<{ success: true; home: ApiHome }>(`/homes/${id}`, {
    method: "PATCH",
    headers: { "X-CSRF-Token": token },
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
    headers: token ? { "X-CSRF-Token": token } : undefined,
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
  theme: string;
};

export function listEventsRequest() {
  return request<{ success: true; events: ApiEvent[] }>("/events");
}

export function getActiveEventRequest() {
  return request<{ success: true; event: ApiEvent | null }>("/events/active");
}

export function createEventRequest(
  token: string,
  payload: { name: string; icon?: string; startDate: string; endDate: string; status?: ApiEvent["status"]; coverUrl?: string; theme?: string }
) {
  return request<{ success: true; event: ApiEvent }>("/events", {
    method: "POST",
    headers: { "X-CSRF-Token": token },
    body: JSON.stringify(payload),
  });
}

export function updateEventRequest(
  token: string,
  id: string,
  payload: Partial<{ name: string; icon: string; startDate: string; endDate: string; status: ApiEvent["status"]; coverUrl: string; theme: string }>
) {
  return request<{ success: true; event: ApiEvent }>(`/events/${id}`, {
    method: "PATCH",
    headers: { "X-CSRF-Token": token },
    body: JSON.stringify(payload),
  });
}

export function activateEventRequest(token: string, id: string) {
  return request<{ success: true; event: ApiEvent }>(`/events/${id}/activate`, {
    method: "PATCH",
    headers: { "X-CSRF-Token": token },
  });
}

export type ApiSponsor = {
  id: string;
  name: string;
  logoUrl?: string | null;
  url?: string | null;
  tier: "local" | "gold" | "platinum";
  city?: string | null;
};

export function listSponsorsRequest(city?: string) {
  const qs = city ? `?city=${encodeURIComponent(city)}` : "";
  return request<{ success: true; sponsors: ApiSponsor[] }>(`/sponsors${qs}`);
}

export function trackSponsorImpressionRequest(
  sponsorId: string,
  payload: { type?: "impression" | "click"; city?: string | null }
) {
  return request<{ success: true; deduped: boolean }>(`/sponsors/${sponsorId}/impressions`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export type ApiSponsorImpressionSummary = {
  sponsorId: string;
  name: string;
  city?: string | null;
  tier: ApiSponsor["tier"];
  impressions: number;
  clicks: number;
};

export function getSponsorImpressionSummaryRequest(token: string) {
  return request<{ success: true; summary: ApiSponsorImpressionSummary[] }>("/sponsors/impressions/summary", {
    headers: { "X-CSRF-Token": token },
  });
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

// ---------- Users (admin) ----------
export type ApiAdminUser = {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  address?: string | null;
  role: "viewer" | "homeowner" | "admin";
  xp: number;
  createdAt: string;
};

export function listUsersRequest(token: string, params?: { role?: string; q?: string }) {
  const qs = new URLSearchParams();
  if (params?.role) qs.set("role", params.role);
  if (params?.q) qs.set("q", params.q);
  const suffix = qs.toString() ? `?${qs.toString()}` : "";
  return request<{ success: true; users: ApiAdminUser[] }>(`/users${suffix}`, {
    headers: { "X-CSRF-Token": token },
  });
}

export function updateUserRoleRequest(token: string, id: string, role: ApiAdminUser["role"]) {
  return request<{ success: true; user: ApiAdminUser }>(`/users/${id}/role`, {
    method: "PATCH",
    headers: { "X-CSRF-Token": token },
    body: JSON.stringify({ role }),
  });
}

export function deleteUserRequest(token: string, id: string) {
  return request<{ success: true }>(`/users/${id}`, {
    method: "DELETE",
    headers: { "X-CSRF-Token": token },
  });
}

// ---------- Sponsors (admin write) ----------
export function createSponsorRequest(
  token: string,
  payload: { name: string; logoUrl?: string; url?: string; tier?: ApiSponsor["tier"]; city?: string }
) {
  return request<{ success: true; sponsor: ApiSponsor }>("/sponsors", {
    method: "POST",
    headers: { "X-CSRF-Token": token },
    body: JSON.stringify(payload),
  });
}

export function updateSponsorRequest(
  token: string,
  id: string,
  payload: Partial<{ name: string; logoUrl: string; url: string; tier: ApiSponsor["tier"]; city: string }>
) {
  return request<{ success: true; sponsor: ApiSponsor }>(`/sponsors/${id}`, {
    method: "PATCH",
    headers: { "X-CSRF-Token": token },
    body: JSON.stringify(payload),
  });
}

export function deleteSponsorRequest(token: string, id: string) {
  return request<{ success: true }>(`/sponsors/${id}`, {
    method: "DELETE",
    headers: { "X-CSRF-Token": token },
  });
}

// ---------- Yard signs (admin) ----------
export type ApiYardSignHome = {
  id: string;
  address: string;
  city: string;
  state: string;
  slug: string;
  title?: string | null;
  yardSignStatus: "requested" | "printed" | "delivered";
  yardSignRequestedAt?: string | null;
  yardSignPrintedAt?: string | null;
  yardSignDeliveredAt?: string | null;
};

export function listYardSignsRequest(token: string, status?: ApiYardSignHome["yardSignStatus"]) {
  const qs = status ? `?status=${status}` : "";
  return request<{ success: true; homes: ApiYardSignHome[] }>(`/yard-signs${qs}`, {
    headers: { "X-CSRF-Token": token },
  });
}

export function updateYardSignStatusRequest(
  token: string,
  homeId: string,
  status: ApiYardSignHome["yardSignStatus"]
) {
  return request<{ success: true; home: ApiYardSignHome }>(`/yard-signs/${homeId}`, {
    method: "PATCH",
    headers: { "X-CSRF-Token": token },
    body: JSON.stringify({ status }),
  });
}
// Homeowner (or admin): report a sign lost/damaged and ask for a new one.
export function requestYardSignReplacementRequest(token: string, homeId: string, reason?: string) {
  return request<{ success: true; home: ApiYardSignHome }>(`/yard-signs/${homeId}/replacement-request`, {
    method: "POST",
    headers: { "X-CSRF-Token": token },
    body: JSON.stringify({ reason }),
  });
}

// ---------- Fulfillments (admin) ----------
export type ApiFulfillment = {
  id: string;
  recipientName: string;
  recipientEmail?: string | null;
  item: string;
  status: "pending" | "shipped" | "delivered";
  notes?: string | null;
  homeId?: string | null;
  nominationId?: string | null;
  home?: { id: string; address: string; slug: string } | null;
  nomination?: { id: string; address: string } | null;
  createdAt: string;
};

export function listFulfillmentsRequest(token: string, status?: ApiFulfillment["status"]) {
  const qs = status ? `?status=${status}` : "";
  return request<{ success: true; fulfillments: ApiFulfillment[] }>(`/fulfillments${qs}`, {
    headers: { "X-CSRF-Token": token },
  });
}

export function createFulfillmentRequest(
  token: string,
  payload: {
    recipientName: string;
    recipientEmail?: string;
    item: string;
    notes?: string;
    homeId?: string;
    nominationId?: string;
    status?: ApiFulfillment["status"];
  }
) {
  return request<{ success: true; fulfillment: ApiFulfillment }>("/fulfillments", {
    method: "POST",
    headers: { "X-CSRF-Token": token },
    body: JSON.stringify(payload),
  });
}

export function updateFulfillmentRequest(
  token: string,
  id: string,
  payload: Partial<{
    status: ApiFulfillment["status"];
    notes: string;
    item: string;
    recipientName: string;
    recipientEmail: string;
  }>
) {
  return request<{ success: true; fulfillment: ApiFulfillment }>(`/fulfillments/${id}`, {
    method: "PATCH",
    headers: { "X-CSRF-Token": token },
    body: JSON.stringify(payload),
  });
}

export function deleteFulfillmentRequest(token: string, id: string) {
  return request<{ success: true }>(`/fulfillments/${id}`, {
    method: "DELETE",
    headers: { "X-CSRF-Token": token },
  });
}
// ---------- Analytics (admin) ----------
export type ApiAnalytics = {
  totalUsers: number;
  usersByRole: Record<string, number>;
  totalHomes: number;
  activeHomes: number;
  nominationsByStatus: Record<string, number>;
  totalSponsors: number;
  totalMessages: number;
  yardSignsByStatus: Record<string, number>;
  fulfillmentsByStatus: Record<string, number>;
  activeEventName: string | null;
  totalScans: number;
  scansToday: number;
  scansByDay: { date: string; count: number }[];
  avgRatingSiteWide: number;
  totalRatings: number;
  recentActivity: {
    type: "scan" | "message";
    homeId: string;
    homeTitle: string;
    homeSlug: string | null;
    authorName?: string;
    rating?: number | null;
    createdAt: string;
  }[];
};

export function getAnalyticsRequest(token: string) {
  return request<{ success: true; analytics: ApiAnalytics }>("/analytics", {
    headers: { "X-CSRF-Token": token },
  });
}