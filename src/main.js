import { createApp } from "vue";
import App from "./App.vue";
import "./assets/fonts.css";
import "./assets/global.css";
import router from "./router";
import { createPinia } from "pinia";
import notificationService from "./lib/notificationService";
import { useAuthStore } from "./stores/auth";
import { useNotificationStore } from "./stores/notification";
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

const app = createApp(App);
const pinia = createPinia();

app.use(router);
app.use(pinia);
app.mount("#app");

// Khởi tạo thông báo và SSE khi trang được tải
const initializeNotifications = async () => {
  const authStore = useAuthStore();

  // Chỉ khởi tạo thông báo và kết nối SSE nếu có token và token hợp lệ
  if (authStore.accessToken && authStore.decodedToken) {
    try {
      console.log("Đang tải thông báo cũ...");
      await notificationService.fetchNotifications();
      console.log("Tải thông báo cũ hoàn tất");

      console.log("Đang thử kết nối SSE...");
      notificationService.connect(); // Kết nối không đồng bộ, bỏ await
      console.log("Yêu cầu kết nối SSE hoàn tất");
    } catch (error) {
      console.error("Khởi tạo thông báo thất bại:", error);
      // Xóa token nếu khởi tạo thất bại
      if (error.response && error.response.status === 401) {
        console.log("Token hết hạn, đang xóa...");
        authStore.clearAccessToken();
      }
    }
  } else {
    console.log("Chưa đăng nhập, bỏ qua khởi tạo thông báo");
    // Khởi tạo lại store thông báo nếu chưa đăng nhập
    const notificationStore = useNotificationStore();
    notificationStore.reset();

    // Xóa token không hợp lệ nếu có
    if (authStore.accessToken && !authStore.decodedToken) {
      console.log("Đang xóa token không hợp lệ...");
      authStore.clearAccessToken();
    }
  }
};

// Thực thi khởi tạo thông báo sau khi router sẵn sàng, tức là sau khi mọi khởi tạo hoàn tất
router.isReady().then(() => {
  const authStore = useAuthStore();

  if (authStore.accessToken && authStore.decodedToken) {
    initializeNotifications(); // ✅ Chỉ thực thi khi đã đăng nhập
  } else {
    console.log("Bỏ qua khởi tạo thông báo ban đầu: Chưa đăng nhập");
  }
});

// Ngắt kết nối SSE khi đóng hoặc làm mới tab trình duyệt
window.addEventListener('beforeunload', () => {
  notificationService.disconnect();
});