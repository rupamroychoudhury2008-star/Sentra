import apiClient from "./api";

export const predictAPI = {

    predict: (frame:any) =>
        apiClient.post("/predict", frame),

    predictBatch: (frames:any[]) =>
        apiClient.post("/predict_batch", frames),

};