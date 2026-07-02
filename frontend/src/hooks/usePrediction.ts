import { useQuery } from "@tanstack/react-query";
import { runtimeApi } from "@/api/runtime";

export function usePrediction() {

    return useQuery({

        queryKey:["prediction"],

        queryFn:runtimeApi.prediction,

        refetchInterval:1000,

    });

}