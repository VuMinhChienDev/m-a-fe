import { defineStore } from "pinia";
import { jwtDecode } from "jwt-decode";
import {
  getDepartmentNameById,
  departmentMap,
  dutyMap,
  positionMap,
} from "@/enums/hqEnums";
import notificationService from "@/lib/notificationService";
import { useNotificationStore } from "@/stores/notification";

export const useAuthStore = defineStore("auth", {
  state: () => ({
    accessToken: localStorage.getItem("accessToken") || "",
  }),
  getters: {
    isAuthenticated(state) {
      if (!state.accessToken) return false;

      try {
        const decoded = jwtDecode(state.accessToken);
    // Kiểm tra thời gian hết hạn của token
        const currentTime = Date.now() / 1000;
        return decoded.exp > currentTime;
      } catch (e) {
        return false;
      }
    },
    decodedToken(state) {
      try {
        return state.accessToken ? jwtDecode(state.accessToken) : null;
      } catch (e) {
        return null;
      }
    },
    userId() {
      return this.decodedToken?.userId || null;
    },
    userName() {
      return this.decodedToken?.userName || "";
    },
    userProfileUrl() {
      return this.decodedToken?.userProfileUrl || "";
    },
    userSignUrl() {
      return this.decodedToken?.userSignUrl || "";
    },
    userEmail() {
      return this.decodedToken?.userEmail || "";
    },
    departmentId() {
      return this.decodedToken?.departmentId || null;
    },
    departmentName() {
      return getDepartmentNameById(this.departmentId);
    },
    dutyId() {
      return this.decodedToken?.dutyId || null;
    },
    dutyName() {
      return dutyMap[this.dutyId] || "";
    },
    positionId() {
      return this.decodedToken?.positionId || null;
    },
    positionName() {
      return positionMap[this.positionId] || "";
    },
    franchiseId() {
      return this.decodedToken?.franchiseId || null;
    },
    franchiseName() {
      return this.decodedToken?.franchiseName || "";
    },
    supplierId() {
      return this.decodedToken?.supplierId || null;
    },
    supplierName() {
      return this.decodedToken?.supplierName || "";
    },
  },
  actions: {
    setAccessToken(token) {
      this.accessToken = token;

      // Lưu vào localStorage để thuận tiện cho phát triển
      localStorage.setItem("accessToken", token);
    },
    async clearAccessToken() {
      // Khi logout: gọi API server để dọn emitter/cache SSE và dọn kết nối cục bộ
      try {
        const api = (await import('@/lib/api')).default;
        await api.delete('/api/notification/disconnect');
        console.log('Gọi API server SSE disconnect hoàn tất');
      } catch (e) {
        // Bỏ qua nếu session đã hết hạn hoặc kết nối server đã bị ngắt
        console.warn('Gọi API server SSE disconnect thất bại (bỏ qua):', e);
      }
      // Dọn dẹp kết nối SSE hiện tại
      try {
        await notificationService.cleanup();
        console.log('Dọn dẹp kết nối SSE hoàn tất');
      } catch (error) {
        console.error('Dọn dẹp kết nối SSE thất bại:', error);
      }

      this.accessToken = "";

      // Chỉ xóa accessToken không thuộc tài khoản người dùng và lịch sử popup.
      // Dữ liệu xóa theo người dùng (localStorage) được giữ nguyên.
      localStorage.removeItem("accessToken");

      // Cũng reset rõ ràng notification store
      const notificationStore = useNotificationStore();
      notificationStore.reset();
      sessionStorage.clear();
    },
    forceLogoutAndClear() {
      console.warn("--- Thực thi đăng xuất bắt buộc và xóa toàn bộ dữ liệu ---");

      // Hàm này xóa toàn bộ localStorage và sessionStorage,
      // bao gồm cả dữ liệu xóa theo người dùng sẽ được khởi tạo lại hoàn toàn.
      const notificationService = require("@/lib/notificationService").default;
      notificationService.disconnect();

      localStorage.clear();
      sessionStorage.clear();

      window.location.href = "/login";
    },
  },
});
