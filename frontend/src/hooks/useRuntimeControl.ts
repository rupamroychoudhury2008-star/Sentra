import { runtimeApi } from "@/api/runtime";

export function useRuntimeControl(){

    return{

        start:runtimeApi.start,

        stop:runtimeApi.stop,

        pause:runtimeApi.pause,

        resume:runtimeApi.resume,

    };

}