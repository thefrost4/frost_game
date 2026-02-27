import 'axios'
declare module 'axios' {
    export interface AxiosRequestConfig {
        _silent?: boolean
    }
    export interface InternalAxiosRequestConfig {
        _silent?: boolean
    }
}