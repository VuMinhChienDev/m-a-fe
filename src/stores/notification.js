import { defineStore } from "pinia";
import { ref, computed, readonly } from "vue";
import { useAuthStore } from "@/stores/auth";

// Các hàm quản lý ID thông báo đã bị xóa theo từng người dùng
const getDeletedIdsKey = () => {
  const authStore = useAuthStore();
  return authStore.userName ? `deleted_notifications_${authStore.userName}` : null;
};

const getDeletedIdsFromStorage = (key) => {
  if (!key) return new Set();
  try {
    const storedIds = localStorage.getItem(key);
    return storedIds ? new Set(JSON.parse(storedIds)) : new Set();
  } catch (e) {
  console.error("Phân tích ID thông báo đã xóa thất bại:", e);
    return new Set();
  }
};

const saveDeletedIdsToStorage = (key, ids) => {
  if (!key) return;
  try {
    localStorage.setItem(key, JSON.stringify(Array.from(ids)));
  } catch (e) {
  console.error("Lưu ID thông báo đã xóa thất bại:", e);
  }
};

export const useNotificationStore = defineStore("notification", () => {
  // --- STATE ---
  const _notifications = ref([]);
  const _unreadCount = ref(0);
  const _isConnected = ref(false);
  const _showRealtimeNotifications = ref(true);
  const _deletedIds = ref(new Set());

  // --- GETTERS ---
  const notifications = readonly(_notifications);
  const unreadCount = readonly(_unreadCount);
  const isConnected = readonly(_isConnected);
  const showRealtimeNotifications = readonly(_showRealtimeNotifications);
  const hasUnreadNotifications = computed(() => _unreadCount.value > 0);
  const deletedIds = readonly(_deletedIds);

  const sortedNotifications = computed(() => {
    return [..._notifications.value].sort((a, b) => {
      if (a.readAt === null && b.readAt !== null) return -1;
      if (a.readAt !== null && b.readAt === null) return 1;
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
  });

  const setNotifications = (freshNotifications) => {
    
    // Chỉ log trong môi trường phát triển
    if (process.env.NODE_ENV === 'development') {
      console.log('📥 Số lượng thông báo nhận từ server:', freshNotifications.length);
    }
    
    // Không cần lọc vì thông báo đã xóa sẽ không trả về từ server
    const validNotifications = freshNotifications;
    
    if (process.env.NODE_ENV === 'development') {
      console.log('✅ Số lượng thông báo hiển thị:', validNotifications.length);
    }
    
    _notifications.value = validNotifications;
    _unreadCount.value = validNotifications.filter((n) => !n.readAt).length;
  };

  const addNotification = (notification) => {

    const existingNotification = _notifications.value.find(n => n.id === notification.id);
    if (existingNotification) {
    console.log('Bỏ qua thông báo trùng:', notification.id);
      return;
    }
    
  console.log('Thêm thông báo mới:', notification.id, notification.content);
    _notifications.value.unshift(notification);
    if (!notification.readAt) {
      _unreadCount.value++;
    }
  };

  const removeNotification = (notificationId) => {

  console.log('Thông báo đã bị xóa:', notificationId);

    const index = _notifications.value.findIndex(
      (n) => n.id === notificationId
    );
    if (index !== -1) {
      if (!_notifications.value[index].readAt) {
        _unreadCount.value = Math.max(0, _unreadCount.value - 1);
      }
      _notifications.value.splice(index, 1);
    }
  };

  const clearReadNotifications = () => {
    const readNotifications = _notifications.value.filter(n => n.readAt);
    if (readNotifications.length === 0) return;
    
  console.log('Đã xóa các thông báo đã đọc:', readNotifications.length, 'cái');

    _notifications.value = _notifications.value.filter(n => !n.readAt);
  };

  const markAsRead = (notificationId) => {
    const notification = _notifications.value.find(
      (n) => n.id === notificationId
    );
    if (notification && !notification.readAt) {
      notification.readAt = new Date().toISOString();
      _unreadCount.value = Math.max(0, _unreadCount.value - 1);
    }
  };

  const markAllAsRead = () => {
    _notifications.value.forEach((notification) => {
      if (!notification.readAt) {
        notification.readAt = new Date().toISOString();
      }
    });
    _unreadCount.value = 0;
  };

  const reset = () => {
    _notifications.value = [];
    _unreadCount.value = 0;
    _isConnected.value = false;
    _showRealtimeNotifications.value = true;
  };

  const setConnectionStatus = (status) => {
    _isConnected.value = status;
  };
  
  const toggleRealtimeNotifications = () => {
    _showRealtimeNotifications.value = !_showRealtimeNotifications.value;
  };

  return {
    notifications,
    unreadCount,
    isConnected,
    showRealtimeNotifications,
    hasUnreadNotifications,
    sortedNotifications,
    deletedIds,
    setNotifications,
    addNotification,
    removeNotification,
    markAsRead,
    markAllAsRead,
    clearReadNotifications,
    setConnectionStatus,
    toggleRealtimeNotifications,
    reset,
  };
}); 