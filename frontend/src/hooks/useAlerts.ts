import { useQuery } from "@tanstack/react-query";
import { runtimeApi } from "@/api/runtime";

export function useAlert(){

    return useQuery({

        queryKey:["alert"],

        queryFn:runtimeApi.alert,

        refetchInterval:1000,

    });

}