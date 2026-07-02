import apiClient from "@/api/api";

export const runtimeApi = {

  health: () => apiClient.get("/runtime/health"),

  snapshot: () => apiClient.get("/runtime/snapshot"),

  status: () => apiClient.get("/runtime/status"),

  statistics: () => apiClient.get("/runtime/statistics"),

  prediction: () => apiClient.get("/runtime/prediction"),

  alert: () => apiClient.get("/runtime/alert"),

  start: () => apiClient.post("/runtime/start"),

  stop: () => apiClient.post("/runtime/stop"),

  pause: () => apiClient.post("/runtime/pause"),

  resume: () => apiClient.post("/runtime/resume"),
};