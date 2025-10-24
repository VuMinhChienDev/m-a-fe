// import { EventSourcePolyfill } from 'event-source-polyfill';
// import { useAuthStore } from '../stores/auth';
// import { useNotificationStore } from '../stores/notification';
// import api from './api';

// class NotificationService {
//   constructor() {
//     this.eventSource = null;
//     this.isConnecting = false;
//   }

//   // Bắt đầu kết nối SSE
//   connect() {
//     const authStore = useAuthStore();
//     const notificationStore = useNotificationStore();

//     if (!authStore.accessToken) {
//       console.log('Kết nối SSE thất bại: không có token.');
//       return;
//     }
//     if (this.isConnecting) {
//       console.log('Kết nối SSE đang tiến hành.');
//       return;
//     }
//     this.isConnecting = true;

//     // Nếu có kết nối cũ thì đóng rõ ràng
//     this.disconnect();

//     const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
//     const lastEventId = localStorage.getItem(`lastEventId_${authStore.decodedToken?.sub}`) || '';
//     const url = `${API_BASE_URL}/api/notification/subscribe?lastEventId=${lastEventId}`;

//   console.log('Thử kết nối SSE:', url);

//     this.eventSource = new EventSourcePolyfill(url, {
//       headers: {
//         Authorization: `Bearer ${authStore.accessToken}`,
//         'Cache-Control': 'no-cache',
//         'Connection': 'keep-alive',
//       },
//   heartbeatTimeout: 120000, // tăng lên 2 phút (xem xét timeout ALB)
//   withCredentials: true, // bao gồm cookie (hỗ trợ Sticky Session)
//     });

//   // Kết nối thành công
//     this.eventSource.onopen = () => {
//   console.log('Kết nối SSE thành công');
//       this.isConnecting = false;
//       notificationStore.setConnectionStatus(true);
//     };

//   // Chỉ xử lý tin nhắn loại 'sse'
//     this.eventSource.addEventListener('sse', event => {
//       if (event.lastEventId) {
//         localStorage.setItem(`lastEventId_${authStore.decodedToken?.sub}`, event.lastEventId);
//       }
//       try {
//         if (event.data && event.data.startsWith('{')) {
//           const parsedData = JSON.parse(event.data);
//           notificationStore.addNotification(parsedData);
//         }
//       } catch (error) {
//         console.error('Lỗi phân tích tin nhắn SSE:', error);
//       }
//     });

//     this.eventSource.addEventListener('heartbeat', event => {
//       console.debug('Nhận heartbeat:', event.data); // thường nhận 'ping'
//     });

//     // Xử lý lỗi (xem xét môi trường ALB)
//   this.eventSource.onerror = async error => {
//       console.error('Lỗi kết nối SSE:', error);
//       this.isConnecting = false;
//       notificationStore.setConnectionStatus(false);
//   this.disconnect(); // Khi xảy ra lỗi, luôn đóng kết nối hiện tại

//       // Trong môi trường ALB, chờ lâu hơn trước khi kết nối lại
//       const reconnectDelay = 3000; // chờ 3 giây
//       console.log(`Thử kết nối lại SSE sau ${reconnectDelay}ms...`);

//       try {
//         // Thử tái cấp accessToken bằng ping
//         await api.get('/api/auth/ping');
//         console.log('Tái cấp token thành công. Thử kết nối SSE lại.');
//         setTimeout(() => this.connect(), reconnectDelay);
//       } catch (reissueError) {
//         console.error('Tái cấp token qua API cuối cùng thất bại. Dừng thử kết nối lại.', reissueError);
//         // interceptor trong api.js sẽ xử lý logout nên không cần thao tác thêm ở đây
//       }
//     };
//   }

//   // Ngắt kết nối SSE
//   disconnect() {
//     if (this.eventSource) {
//       this.eventSource.close();
//       this.eventSource = null;
//       console.log('Đã đóng kết nối SSE hiện tại.');
//     }
//     // Khởi tạo lại trạng thái isConnecting
//     this.isConnecting = false;
//     const notificationStore = useNotificationStore();
//     if (notificationStore) {
//       notificationStore.setConnectionStatus(false);
//     }
//   }

//   // Lấy danh sách thông báo và cập nhật store
//   async fetchNotifications() {
//     const notificationStore = useNotificationStore();
//     try {
//       const response = await api.get('/api/notification/list');
//       notificationStore.setNotifications(response.data);
//     } catch (error) {
//       console.error('Lấy danh sách thông báo thất bại:', error);
//       throw error;
//     }
//   }

//   // Xử lý đánh dấu thông báo cụ thể là đã đọc
//   async markAsRead(notificationId) {
//     try {
//       await api.patch(`/api/notification/${notificationId}/read`);
//   // Khi thành công, cập nhật trực tiếp trạng thái trong store
//       const notificationStore = useNotificationStore();
//       notificationStore.markAsRead(notificationId);
//     } catch (error) {
//       console.error('Đánh dấu thông báo là đã đọc thất bại:', error);
//       throw error;
//     }
//   }

//   // Xử lý đánh dấu tất cả thông báo là đã đọc
//   async markAllAsRead() {
//     const notificationStore = useNotificationStore();
//     try {
//       await api.patch('/api/notification/read-all');
//       notificationStore.markAllAsRead();
//     } catch (error) {
//       console.error('Đánh dấu tất cả thông báo là đã đọc thất bại:', error);
//       throw error;
//     }
//   }

//   // Xóa tất cả thông báo đã đọc
//   async deleteAllRead() {
//     const notificationStore = useNotificationStore();
//     try {
//       await api.delete('/api/notification/delete/read-all');
//       notificationStore.clearReadNotifications();
//     } catch (error) {
//       console.error('Xóa thông báo đã đọc thất bại:', error);
//       throw error;
//     }
//   }

//   // Xóa thông báo cụ thể
//   async deleteNotification(notificationId) {
//     const notificationStore = useNotificationStore();
//     try {
//       await api.delete(`/api/notification/delete/${notificationId}`);
//       notificationStore.removeNotification(notificationId);
//     } catch (error) {
//       console.error('Xóa thông báo thất bại:', error);
//       throw error;
//     }
//   }
  
//   // Dọn dẹp khi logout
//   cleanup() {
//     this.disconnect();
//     const notificationStore = useNotificationStore();
//     notificationStore.reset();
    
//   // Xóa cả lastEventId
//     const authStore = useAuthStore();
//     if (authStore.decodedToken?.sub) {
//       localStorage.removeItem(`lastEventId_${authStore.decodedToken.sub}`);
//     }
//   }
// }

// // Tạo instance singleton
// const notificationService = new NotificationService();

// export default notificationService;


import { EventSourcePolyfill } from 'event-source-polyfill';
import { useAuthStore } from '../stores/auth';
import { useNotificationStore } from '../stores/notification';
import api from './api';

class NotificationService {
  constructor() {
    this.eventSource = null;
    this.isConnecting = false;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.baseReconnectDelay = 3000; // 3 giây
  }

  // Bắt đầu kết nối SSE
  connect() {
    const authStore = useAuthStore();
    const notificationStore = useNotificationStore();

    // Kiểm tra token hợp lệ
    if (!authStore.accessToken) {
      console.log('Kết nối SSE thất bại: không có access token.');
      notificationStore.setConnectionStatus(false);
      return;
    }

    // Ngăn chặn kết nối đồng thời
    if (this.isConnecting) {
      console.log('Kết nối SSE đang tiến hành.');
      return;
    }
    this.isConnecting = true;

    // Đóng kết nối cũ nếu tồn tại
    this.disconnect();

    const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
    const lastEventId = localStorage.getItem(`lastEventId_${authStore.decodedToken?.sub}`) || '';
    const url = `${API_BASE_URL}/api/notification/subscribe?lastEventId=${lastEventId}`;

    console.log('Thử kết nối SSE:', url);

    this.eventSource = new EventSourcePolyfill(url, {
      headers: {
        Authorization: `Bearer ${authStore.accessToken}`,
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
      heartbeatTimeout: 120000, // 2 phút, phù hợp với ALB timeout
      withCredentials: true, // Hỗ trợ sticky session và refresh token qua cookie
    });

    // Kết nối thành công
    this.eventSource.onopen = () => {
      console.log('Kết nối SSE thành công');
      this.isConnecting = false;
      this.reconnectAttempts = 0; // Reset số lần thử kết nối lại
      notificationStore.setConnectionStatus(true);
    };

    // Xử lý tin nhắn SSE
    this.eventSource.addEventListener('sse', (event) => {
      if (event.lastEventId) {
        localStorage.setItem(`lastEventId_${authStore.decodedToken?.sub}`, event.lastEventId);
      }
      try {
        if (event.data && event.data.startsWith('{')) {
          const parsedData = JSON.parse(event.data);
          notificationStore.addNotification(parsedData);
        }
      } catch (error) {
        console.error('Lỗi phân tích tin nhắn SSE:', error);
      }
    });

    // Xử lý heartbeat
    this.eventSource.addEventListener('heartbeat', (event) => {
      console.debug('Nhận heartbeat:', event.data); // Thường là 'ping'
    });

    // Xử lý lỗi SSE
    this.eventSource.onerror = async (error) => {
      console.error('Lỗi kết nối SSE:', error);
      this.isConnecting = false;
      notificationStore.setConnectionStatus(false);
      this.disconnect(); // Đóng kết nối hiện tại

      // Giới hạn số lần thử kết nối lại
      if (this.reconnectAttempts >= this.maxReconnectAttempts) {
        console.error('Đạt giới hạn thử kết nối lại. Dừng kết nối SSE.');
        notificationStore.setConnectionStatus(false);
        return;
      }

      // Tính toán thời gian chờ với exponential backoff
      const reconnectDelay = this.baseReconnectDelay * Math.pow(2, this.reconnectAttempts);
      console.log(`Thử kết nối lại SSE sau ${reconnectDelay}ms...`);
      this.reconnectAttempts++;

      try {
        // Thử làm mới token bằng cách gọi API ping
        await api.get('/api/auth/ping');
        console.log('Ping thành công. Thử kết nối SSE lại.');
        setTimeout(() => this.connect(), reconnectDelay);
      } catch (pingError) {
        console.error('Lỗi khi gọi /api/auth/ping:', pingError);

        // Nếu lỗi là 419 (token hết hạn), để interceptor trong api.js xử lý
        if (pingError.response?.status === 419) {
          console.log('Token hết hạn, đợi interceptor làm mới token.');
          // Interceptor trong api.js sẽ tự động làm mới token và đăng xuất nếu thất bại
          setTimeout(() => this.connect(), reconnectDelay);
        } else {
          console.error('Lỗi không phải do token. Dừng kết nối lại.');
          notificationStore.setConnectionStatus(false);
        }
      }
    };
  }

  // Ngắt kết nối SSE
  disconnect() {
    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = null;
      console.log('Đã đóng kết nối SSE hiện tại.');
    }
    this.isConnecting = false;
    const notificationStore = useNotificationStore();
    notificationStore.setConnectionStatus(false);
  }

  // Lấy danh sách thông báo và cập nhật store
  async fetchNotifications() {
    const notificationStore = useNotificationStore();
    try {
      const response = await api.get('/api/notification/list');
      notificationStore.setNotifications(response.data);
    } catch (error) {
      console.error('Lấy danh sách thông báo thất bại:', error);
      throw error;
    }
  }

  // Đánh dấu thông báo cụ thể là đã đọc
  async markAsRead(notificationId) {
    try {
      await api.patch(`/api/notification/${notificationId}/read`);
      const notificationStore = useNotificationStore();
      notificationStore.markAsRead(notificationId);
    } catch (error) {
      console.error('Đánh dấu thông báo là đã đọc thất bại:', error);
      throw error;
    }
  }

  // Đánh dấu tất cả thông báo là đã đọc
  async markAllAsRead() {
    const notificationStore = useNotificationStore();
    try {
      await api.patch('/api/notification/read-all');
      notificationStore.markAllAsRead();
    } catch (error) {
      console.error('Đánh dấu tất cả thông báo là đã đọc thất bại:', error);
      throw error;
    }
  }

  // Xóa tất cả thông báo đã đọc
  async deleteAllRead() {
    const notificationStore = useNotificationStore();
    try {
      await api.delete('/api/notification/delete/read-all');
      notificationStore.clearReadNotifications();
    } catch (error) {
      console.error('Xóa thông báo đã đọc thất bại:', error);
      throw error;
    }
  }

  // Xóa thông báo cụ thể
  async deleteNotification(notificationId) {
    const notificationStore = useNotificationStore();
    try {
      await api.delete(`/api/notification/delete/${notificationId}`);
      notificationStore.removeNotification(notificationId);
    } catch (error) {
      console.error('Xóa thông báo thất bại:', error);
      throw error;
    }
  }

  // Dọn dẹp khi đăng xuất
  cleanup() {
    this.disconnect();
    const notificationStore = useNotificationStore();
    notificationStore.reset();
    const authStore = useAuthStore();
    if (authStore.decodedToken?.sub) {
      localStorage.removeItem(`lastEventId_${authStore.decodedToken.sub}`);
    }
    this.reconnectAttempts = 0; // Reset số lần thử kết nối lại
  }
}

// Tạo instance singleton
const notificationService = new NotificationService();

export default notificationService;