import apiClient from "@/api/api";

export const modelApi = {

    info:()=>apiClient.get("/model/info"),

};