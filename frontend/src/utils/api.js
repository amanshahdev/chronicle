import axios from "axios";

const API_BASE_URL =
  process.env.REACT_APP_API_URL || "https://chronicle-n7tu.onrender.com/api";

const api = axios.create({ baseURL: API_BASE_URL, timeout: 30000 });

// Request cache for analytics endpoints
const requestCache = new Map();
const CACHE_DURATION = 30000; // 30 seconds

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("ch_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("ch_token");
      if (
        !window.location.pathname.includes("/login") &&
        !window.location.pathname.includes("/signup")
      ) {
        window.location.href = "/login";
      }
    }
    if (err.response?.status === 429) {
      console.warn("Rate limit exceeded. Please slow down your requests.");
    }
    return Promise.reject(err);
  },
);

// Helper to get cached response or make request
const cachedRequest = (key, fn) => {
  const cached = requestCache.get(key);
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return Promise.resolve(cached.data);
  }

  return fn().then((res) => {
    requestCache.set(key, { data: res, timestamp: Date.now() });
    return res;
  });
};

export const authAPI = {
  register: (d) => api.post("/auth/register", d),
  login: (d) => api.post("/auth/login", d),
  getMe: () => api.get("/auth/me"),
  updateProfile: (d) => api.put("/auth/profile", d),
  changePassword: (d) => api.put("/auth/change-password", d),
};

export const tasksAPI = {
  getAll: (p) => api.get("/tasks", { params: p }),
  getOne: (id) => api.get(`/tasks/${id}`),
  create: (d) => api.post("/tasks", d),
  update: (id, d) => api.put(`/tasks/${id}`, d),
  updateStatus: (id, status) => api.patch(`/tasks/${id}/status`, { status }),
  delete: (id) => api.delete(`/tasks/${id}`),
  bulkDelete: (ids) => api.delete("/tasks/bulk", { data: { taskIds: ids } }),
  toggleSubtask: (tid, sid) => api.patch(`/tasks/${tid}/subtask/${sid}`),
};

export const aiAPI = {
  generatePlan: (d) => api.post("/ai/generate-plan", d),
  getPlans: (p) =>
    cachedRequest(`plans-${JSON.stringify(p || {})}`, () =>
      api.get("/ai/plans", { params: p }),
    ),
  getLatest: () =>
    cachedRequest("latest-plan", () => api.get("/ai/plans/latest")),
  getPlan: (id) =>
    cachedRequest(`plan-${id}`, () => api.get(`/ai/plans/${id}`)),
  toggleItem: (pid, iid) => api.patch(`/ai/plans/${pid}/item/${iid}`),
  feedback: (pid, d) => api.post(`/ai/plans/${pid}/feedback`, d),
  deletePlan: (id) => api.delete(`/ai/plans/${id}`),
};

export const analyticsAPI = {
  getOverview: () =>
    cachedRequest("overview", () => api.get("/analytics/overview")),
  getTrends: (d) =>
    cachedRequest(`trends-${d}`, () =>
      api.get("/analytics/trends", { params: { days: d } }),
    ),
  getByCategory: () =>
    cachedRequest("by-category", () => api.get("/analytics/by-category")),
  getByPriority: () =>
    cachedRequest("by-priority", () => api.get("/analytics/by-priority")),
  getProductivity: () =>
    cachedRequest("productivity", () =>
      api.get("/analytics/productivity-history"),
    ),
  getCalendar: (y, m) =>
    cachedRequest(`calendar-${y}-${m}`, () =>
      api.get("/analytics/calendar", { params: { year: y, month: m } }),
    ),
};

export default api;
