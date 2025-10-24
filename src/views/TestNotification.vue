<template>
  <div class="test-notification">
    <h1>KIỂM TRA HỆ THỐNG THÔNG BÁO</h1>
    
    <div class="test-section">
      <h2>TRẠNG THÁI KẾT NỐI</h2>
      <div class="status-info">
        <p>Trạng thái kết nối SSE: 
          <span :class="{ 'connected': isConnected, 'disconnected': !isConnected }">
            {{ isConnected ? 'Đã kết nối' : 'Ngắt kết nối' }}
          </span>
        </p>
        <p>Thông báo chưa đọc: {{ unreadCount }} cái</p>
        <p>Tổng số thông báo: {{ notifications.length }} cái</p>
      </div>
    </div>

    <div class="test-section">
      <h2>KIỂM TRA THÔNG BÁO THỜI GIAN THỰC</h2>
      <div class="realtime-test">
        <div class="status-info">
          <p>Trạng thái thông báo thời gian thực: 
            <span :class="{ 'enabled': showRealtimeNotifications, 'disabled': !showRealtimeNotifications }">
              {{ showRealtimeNotifications ? 'Đã kích hoạt' : 'Đã tắt' }}
            </span>
          </p>
        </div>
        <div class="action-buttons">
          <button @click="toggleRealtimeNotifications" class="btn btn-primary">
            {{ showRealtimeNotifications ? 'Tắt thông báo thời gian thực' : 'Bật thông báo thời gian thực' }}
          </button>
          <button @click="addTestNotification" class="btn btn-success">
            Thêm thông báo kiểm tra
          </button>
          <button @click="simulateSSENotification" class="btn btn-warning">
            Mô phỏng SSE
          </button>
        </div>
      </div>
    </div>

    <div class="test-section">
      <h2>QUẢN LÝ THÔNG BÁO</h2>
      <div class="action-buttons">
        <button @click="refreshNotifications" class="btn btn-primary">
          Làm mới thông báo
        </button>
        <button @click="markAllAsRead" class="btn btn-success" :disabled="!hasUnreadNotifications">
          Đánh dấu tất cả là đã đọc
        </button>
        <button @click="deleteAllRead" class="btn btn-warning" :disabled="!hasReadNotifications">
          Xóa thông báo đã đọc
        </button>
        <button @click="reconnectSSE" class="btn btn-info">
          Kết nối lại SSE
        </button>
      </div>
    </div>

    <div class="test-section">
      <h2>DANH SÁCH THÔNG BÁO</h2>
      <div class="notification-list">
        <div v-if="notifications.length === 0" class="empty-state">
          <p>Không có thông báo.</p>
        </div>
        
        <div 
          v-for="notification in sortedNotifications" 
          :key="notification.id"
          class="notification-item"
          :class="{ 'unread': !notification.readAt }"
        >
          <div class="notification-content">
            <h4>{{ notification.content }}</h4>
            <p class="notification-meta">
              <span class="type">{{ getNotificationTypeText(notification.type) }}</span>
              <span class="time">{{ formatTime(notification.createdAt) }}</span>
              <span class="status">{{ notification.readAt ? 'Đã đọc' : 'Chưa đọc' }}</span>
            </p>
          </div>
          
          <div class="notification-actions">
            <button 
              v-if="!notification.readAt"
              @click="markAsRead(notification.id)"
              class="btn btn-sm btn-success"
            >
              Đã đọc
            </button>
            <button 
              @click="deleteNotification(notification.id)"
              class="btn btn-sm btn-danger"
            >
              Xóa
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useNotificationStore } from '@/stores/notification';
import notificationService from '@/lib/notificationService';

const notificationStore = useNotificationStore();

// Thuộc tính tính toán
const notifications = computed(() => notificationStore.notifications);
const unreadCount = computed(() => notificationStore.unreadCount);
const hasUnreadNotifications = computed(() => notificationStore.hasUnreadNotifications);
const sortedNotifications = computed(() => notificationStore.sortedNotifications);
const isConnected = computed(() => notificationStore.isConnected);
const showRealtimeNotifications = computed(() => notificationStore.showRealtimeNotifications);

const hasReadNotifications = computed(() => {
  return notifications.value.some(n => n.readAt);
});

// Phương thức
const refreshNotifications = async () => {
  try {
    await notificationService.fetchNotifications();
  } catch (error) {
    console.error('Làm mới thông báo thất bại:', error);
  }
};

const markAsRead = async (notificationId) => {
  try {
    await notificationService.markAsRead(notificationId);
  } catch (error) {
    console.error('Đánh dấu thông báo là đã đọc thất bại:', error);
  }
};

const markAllAsRead = async () => {
  try {
    await notificationService.markAllAsRead();
  } catch (error) {
    console.error('Đánh dấu tất cả thông báo là đã đọc thất bại:', error);
  }
};

const deleteNotification = async (notificationId) => {
  try {
    await notificationService.deleteNotification(notificationId);
  } catch (error) {
    console.error('Xóa thông báo thất bại:', error);
  }
};

const deleteAllRead = async () => {
  try {
    await notificationService.deleteAllRead();
  } catch (error) {
    console.error('Xóa thông báo đã đọc thất bại:', error);
  }
};

const reconnectSSE = async () => {
  try {
    await notificationService.connect();
  } catch (error) {
    console.error('Kết nối lại SSE thất bại:', error);
  }
};

const toggleRealtimeNotifications = () => {
  notificationStore.toggleRealtimeNotifications();
};

const addTestNotification = () => {
  const testNotification = {
    id: Date.now().toString(),
    content: `Thông báo kiểm tra ${new Date().toLocaleTimeString()}`,
    type: 'ORDER_RESPONSE',
    createdAt: new Date().toISOString(),
    readAt: null
  };
  
  notificationStore.addNotification(testNotification);
};

const simulateSSENotification = () => {
  // Mô phỏng như nhận được từ SSE
  const testNotification = {
    id: `sse-${Date.now()}`,
    content: `Thông báo mô phỏng SSE ${new Date().toLocaleTimeString()}`,
    type: 'ORDER_RESPONSE',
    createdAt: new Date().toISOString(),
    readAt: null
  };
  
  console.log('Tạo thông báo mô phỏng SSE:', testNotification);
  notificationStore.addNotification(testNotification);
};

const getNotificationTypeText = (type) => {
  const typeMap = {
    'ABNORMAL_ORDER': 'Đơn hàng bất thường',
    'LOW_STOCK': 'Tồn kho thấp',
    'APPROVAL_REQUEST': 'Yêu cầu phê duyệt',
    'APPROVAL_RESPONSE': 'Phản hồi phê duyệt',
    'DELIVERY_INFO_RESPONSE': 'Thông tin giao hàng',
    'ABNORMAL_PRODUCT': 'Sản phẩm bất thường',
    'ORDER_RESPONSE': 'Phản hồi đơn hàng',
    'RETURN_REQUEST': 'Yêu cầu trả hàng',
    'RETURN_RESPONSE': 'Phản hồi trả hàng'
  };
  return typeMap[type] || type;
};

const formatTime = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleString('vi-VN');
};
</script>

<style scoped>
.test-notification {
  max-width: 800px;
  margin: 0 auto;
  padding: 24px;
}

.test-notification h1 {
  color: #333;
  margin-bottom: 32px;
  text-align: center;
}

.test-section {
  background: white;
  border-radius: 8px;
  padding: 24px;
  margin-bottom: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.test-section h2 {
  color: #555;
  margin-bottom: 16px;
  font-size: 18px;
}

.status-info p {
  margin: 8px 0;
  font-size: 14px;
}

.status-info .connected {
  color: #28a745;
  font-weight: bold;
}

.status-info .disconnected {
  color: #dc3545;
  font-weight: bold;
}

.status-info .enabled {
  color: #28a745;
  font-weight: bold;
}

.status-info .disabled {
  color: #dc3545;
  font-weight: bold;
}

.action-buttons {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.btn {
  padding: 8px 16px;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-primary {
  background-color: #007bff;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background-color: #0056b3;
}

.btn-success {
  background-color: #28a745;
  color: white;
}

.btn-success:hover:not(:disabled) {
  background-color: #1e7e34;
}

.btn-warning {
  background-color: #ffc107;
  color: #212529;
}

.btn-warning:hover:not(:disabled) {
  background-color: #e0a800;
}

.btn-info {
  background-color: #17a2b8;
  color: white;
}

.btn-info:hover:not(:disabled) {
  background-color: #117a8b;
}

.btn-danger {
  background-color: #dc3545;
  color: white;
}

.btn-danger:hover:not(:disabled) {
  background-color: #c82333;
}

.btn-sm {
  padding: 4px 8px;
  font-size: 12px;
}

.notification-list {
  max-height: 400px;
  overflow-y: auto;
}

.empty-state {
  text-align: center;
  padding: 32px;
  color: #666;
}

.notification-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  margin-bottom: 8px;
  background-color: #f8f9fa;
}

.notification-item.unread {
  background-color: #e3f2fd;
  border-color: #2196f3;
}

.notification-content h4 {
  margin: 0 0 8px 0;
  font-size: 14px;
  color: #333;
}

.notification-meta {
  display: flex;
  gap: 12px;
  font-size: 12px;
  color: #666;
}

.notification-meta .type {
  background-color: #e9ecef;
  padding: 2px 6px;
  border-radius: 12px;
}

.notification-meta .status {
  font-weight: bold;
}

.notification-actions {
  display: flex;
  gap: 8px;
}

.realtime-test {
  margin-bottom: 16px;
}

@media (max-width: 768px) {
  .test-notification {
    padding: 16px;
  }
  
  .action-buttons {
    flex-direction: column;
  }
  
  .notification-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .notification-actions {
    align-self: flex-end;
  }
}
</style> 