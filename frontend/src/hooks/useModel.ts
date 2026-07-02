import { useQuery } from "@tanstack/react-query";
import { modelApi } from "@/api/model";

export function useModel(){

    return useQuery({

        queryKey:["model"],

        queryFn:modelApi.info,

        staleTime:Infinity,

    });

}