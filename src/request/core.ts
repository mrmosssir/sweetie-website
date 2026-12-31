import axios, { InternalAxiosRequestConfig, type AxiosResponse } from "axios";
import { signOut } from "firebase/auth";
import router from "@/router";
import { auth } from "../firebase";
import type { ApiResponse } from "../types/api";

// Declare custom meta field in AxiosRequestConfig
declare module "axios" {
  interface AxiosRequestConfig {
    meta?: {
      admin?: boolean;
    };
  }

  // 覆蓋返回類型，讓外部泛型 R 作為最終返回值
  export interface AxiosInstance {
    get<T, R = ApiResponse<T>>(url: string, config?: AxiosRequestConfig): Promise<R>;
    post<T, R = ApiResponse<T>>(url: string, data?: T, config?: AxiosRequestConfig): Promise<R>;
    put<T, R = ApiResponse<T>>(url: string, data?: T, config?: AxiosRequestConfig): Promise<R>;
    delete<T, R = ApiResponse<T>>(url: string, config?: AxiosRequestConfig): Promise<R>;
  }
}

// Create axios instance
const request = axios.create({
  baseURL: `${import.meta.env.VITE_API_PATH}`,
  withCredentials: true,
});

// Request interceptors
request.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
  if (config.meta?.admin) {
    const user = auth.currentUser;

    if (!user) {
      router.push("/login");
      return Promise.reject(new Error("No user logged in"));
    }

    const token = await user.getIdToken();
    config.headers["X-Auth-Token"] = `Bearer ${token}`;
  }

  return config;
});

// Response interceptors
request.interceptors.response.use(
  (response: AxiosResponse<ApiResponse>) => {
    return response.data as unknown as AxiosResponse;
  },
  async (error) => {
    const status = error.response?.status;
    if (error.config?.meta?.admin && (status === 401 || status === 403)) {
      if (status === 403) {
        await signOut(auth);
        router.push({ path: "/login", query: { error: "forbidden" } });
      } else {
        router.push("/login");
      }
    }
    return Promise.reject(error);
  },
);

export default request;
