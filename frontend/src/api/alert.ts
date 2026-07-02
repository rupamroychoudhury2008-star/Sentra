import apiClient from "@/api/api";

export const alertsApi = {

    list: () => apiClient.get("/alerts"),

    statistics: () => apiClient.get("/statistics"),

};