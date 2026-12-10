import axios from "axios"

export const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:8080",
    withCredentials: true
})

const SKIP = ["/api/auth/getme", "/api/auth/login"]
const PUBLIC = ["/login", "/register", "/forget-password", "/verify-email",
    "/change-Password", "/set-password", "/unauthorized"]


api.interceptors.response.use(
    (res) => res,
    (err) => {
        const url = err.config?.url ?? ""
        const path = window.location.pathname
        if (err.response?.status === 401 && !SKIP.some((s) => url.includes(s))
            && !PUBLIC.includes(path) && !path.startsWith("/t/")) {
            window.location.assign("/login")
        }
        return Promise.reject(err)
    }
)


export const getErrorMessage = (err, fallback = "Something went wrong") =>
    err?.response?.data?.message || err?.message || fallback