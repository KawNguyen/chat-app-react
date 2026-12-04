// src/lib/axios.ts
import axios from "axios"
import { queryClient } from "./query-client"

export const instance = axios.create({
  baseURL: `${import.meta.env.VITE_BE_URL}/api/v1`,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
})

instance.interceptors.response.use(
  (res) => res,
  (err) => {
    const isMeRequest = err.config?.url?.includes("/me")

    if (err.response?.status === 401 && !isMeRequest) {
      queryClient.setQueryData(["me"], null)
    }

    return Promise.reject(err)
  }
)
