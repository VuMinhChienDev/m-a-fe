"use client"

import axios from "axios"
import { useAuthStore } from "@/stores/auth"
import { useToast } from "@/composables/useToast"
import router from "@/router"

// Tạo instance toast
const toast = useToast()

// Lấy API URL từ biến môi trường
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000"

// Tạo instance Axios
const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // Cần thiết để truyền refreshToken qua HttpOnly cookie
})

// Interceptor request: tự động chèn accessToken
api.interceptors.request.use(
  (config) => {
    const authStore = useAuthStore()

    if (authStore.accessToken) {
      config.headers.Authorization = `Bearer ${authStore.accessToken}`
    }
    return config
  },
  (error) => Promise.reject(error),
)

// Interceptor response: 401 → cấp lại token → thử lại request
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    // Trường hợp hết hạn accessToken trả về 419 (kiểm tra tránh lặp vô hạn)
    if (error.response?.status === 419 && !originalRequest._retry) {
      originalRequest._retry = true
      const authStore = useAuthStore()

      try {
        const res = await axios.post(
          `${API_BASE_URL}/api/auth/reissue`,
          null, // refreshToken nằm trong HttpOnly cookie nên không cần body
          { withCredentials: true },
        )

        const newAccessToken = res.headers["authorization"] || res.headers["Authorization"]
        if (!newAccessToken) {
          throw new Error("Cấp lại token thất bại - Không có token trong phản hồi")
        }

        authStore.setAccessToken(newAccessToken.replace("Bearer ", ""))

        // Chèn token mới vào request gốc rồi thử lại
        originalRequest.headers.Authorization = newAccessToken
        return api(originalRequest)
      } catch (refreshError) {
        console.error("Cấp lại thất bại → chuyển về trang đăng nhập")
        // Xóa token trực tiếp thay vì gọi clearAccessToken (tránh lặp vô hạn)
        authStore.accessToken = ""
        localStorage.removeItem("accessToken")

        // Hiển thị thông báo bằng toast
        toast.error("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.")

        router.push("/login")
        return Promise.reject(refreshError)
      }
    }

    const message = error.response?.data?.message || "Yêu cầu thất bại. Vui lòng thử lại sau."

    // Sử dụng toast thay cho alert
    if (error.response?.status >= 500) {
      toast.error(message)
    } else if (error.response?.status >= 400) {
      if (message != "Token đã đăng xuất.") toast.warning(message)
      else toast.success("Đã đăng xuất.")
    } else {
      toast.error(message)
    }

    return Promise.reject(error)
  },
)

export default api
