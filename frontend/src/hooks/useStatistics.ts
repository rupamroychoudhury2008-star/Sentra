import { useQuery } from "@tanstack/react-query";
import { alertsApi } from "@/api/alert";

export function useStatistics(){

    return useQuery({

        queryKey:["statistics"],

        queryFn:alertsApi.statistics,

        refetchInterval:1000,

    });

}