import axios, {
  type AxiosError,
  type AxiosInstance,
  type InternalAxiosRequestConfig,
} from "axios"
import { getBrowserApiBaseUrl, getLoginUrl } from "@/lib/env"
import { toApiError, type ApiError } from "@/lib/api/errors"
import {
  clearAccessToken,
  getAccessToken,
  setAccessToken,
} from "@/lib/api/token-store"

type RetriableConfig = InternalAxiosRequestConfig & {
  _retry?: boolean
}

const REFRESH_PATH = "/api/auth/session/refresh"
const SKIP_REFRESH_PATHS = [
  "/api/auth/session/login",
  "/api/auth/session/register",
  "/api/auth/session/refresh",
  "/api/auth/session/logout",
  "/auth/login",
  "/auth/register",
  "/auth/refresh",
  "/auth/logout",
]

let refreshPromise: Promise<string | null> | null = null

function shouldSkipRefresh(url: string | undefined): boolean {
  if (!url) return false
  return SKIP_REFRESH_PATHS.some((path) => url.includes(path))
}

async function refreshAccessToken(): Promise<string | null> {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const { data } = await axios.post<{ access?: string }>(
          REFRESH_PATH,
          {},
          { withCredentials: true }
        )
        const access = typeof data?.access === "string" ? data.access : null
        setAccessToken(access)
        return access
      } catch {
        clearAccessToken()
        return null
      } finally {
        refreshPromise = null
      }
    })()
  }
  return refreshPromise
}

function redirectToLogin(): void {
  if (typeof window === "undefined") return
  const next = `${window.location.pathname}${window.location.search}`
  window.location.assign(getLoginUrl(next))
}

export const apiClient: AxiosInstance = axios.create({
  baseURL: getBrowserApiBaseUrl(),
  headers: { "Content-Type": "application/json" },
  timeout: 30_000,
  withCredentials: true,
})

apiClient.interceptors.request.use((config) => {
  const token = getAccessToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const apiError: ApiError = toApiError(error)
    const config = error.config as RetriableConfig | undefined
    const status = error.response?.status

    if (
      status === 401 &&
      config &&
      !config._retry &&
      !shouldSkipRefresh(config.url)
    ) {
      config._retry = true
      const access = await refreshAccessToken()
      if (access) {
        config.headers.Authorization = `Bearer ${access}`
        return apiClient.request(config)
      }
      redirectToLogin()
    }

    return Promise.reject(apiError)
  }
)

/** Dedicated same-origin BFF client (auth session routes). */
export const sessionClient: AxiosInstance = axios.create({
  baseURL: "",
  headers: { "Content-Type": "application/json" },
  timeout: 30_000,
  withCredentials: true,
})

export { refreshAccessToken }
