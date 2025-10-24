
<template>
  <div v-if="modelValue" class="modal-overlay">
    <div class="modal-content">
      <div class="modal-header">
        <img src="@/assets/setting.png" alt="Cài đặt" class="modal-icon-img" />
        <span class="modal-title">Quản lý thời gian đóng đơn hàng</span>
        <button class="modal-close" @click="$emit('update:modelValue', false)">&times;</button>
      </div>
      <div class="modal-desc">
        Đăng ký thời gian đóng đơn hàng áp dụng chung cho các chi nhánh.<br />
        Đơn hàng ở trạng thái chờ tiếp nhận sẽ được chuyển sang trạng thái đang xem xét vào thời gian đã cài đặt.
      </div>
      <hr class="modal-divider" />
      
      <!-- Trạng thái đang tải -->
      <div v-if="loading" class="loading-section">
        <div class="loading-spinner"></div>
        <span>Đang tải thông tin thời gian đóng đơn...</span>
      </div>
      
      <!-- Trạng thái lỗi -->
      <div v-else-if="error" class="error-section">
        <span class="error-icon">⚠️</span>
        <span class="error-text">{{ error }}</span>
        <button class="btn btn-retry" @click="fetchCurrentDeadline">Thử lại</button>
      </div>
      
      <!-- Trạng thái bình thường -->
      <template v-else>
        <div class="modal-section">
          <div class="section-label">Thời gian đóng đơn hàng hiện tại</div>
          <div class="current-deadline-box">
            <img src="@/assets/clock.png" alt="Đồng hồ" class="clock-img" />
            <span class="current-deadline-text">
              Thời gian đóng đơn hàng <b>{{ currentDeadline || '--:--' }}</b>
            </span>
            <span v-if="currentDeadline" class="badge">Đã cài đặt</span>
            <span v-else class="badge badge-empty">Chưa cài đặt</span>
          </div>
        </div>
        <div class="modal-section">
          <div class="section-label">Cài đặt thời gian đóng đơn mới</div>
          <input
            v-model="newDeadline"
            type="time"
            class="deadline-input"
            placeholder="12:30 PM"
            :disabled="submitting"
          />
        </div>
        <div class="modal-actions">
          <button 
            class="btn btn-primary" 
            :disabled="!newDeadline || submitting" 
            @click="showConfirm = true"
          >
            <span v-if="submitting" class="btn-spinner"></span>
            {{ submitting ? 'Đang đăng ký...' : '+ Đăng ký thời gian đóng đơn' }}
          </button>
        </div>
      </template>
      <!-- Modal xác nhận -->
      <div v-if="showConfirm" class="confirm-overlay">
        <div class="confirm-modal">
          <div class="confirm-header">
            <span class="confirm-emoji">🕙</span>
            <span class="confirm-title">Đăng ký thời gian đóng đơn hàng</span>
            <button class="confirm-close" @click="showConfirm = false">&times;</button>
          </div>
          <div class="confirm-body">
            <div class="confirm-message">
              Bạn có muốn thay đổi thời gian đóng đơn hàng không?
            </div>
          </div>
          <div class="confirm-actions">
            <button class="btn btn-cancel" @click="showConfirm = false" :disabled="submitting">Hủy</button>
            <button class="btn btn-main" @click="onConfirmRegister" :disabled="submitting">
              <span v-if="submitting" class="btn-spinner"></span>
              Đăng ký
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import api from '@/lib/api'
import { useToast } from "@/composables/useToast";

const toast = useToast();

const props = defineProps({
  modelValue: Boolean
})
const emit = defineEmits(['update:modelValue', 'register'])

const currentDeadline = ref('')
const newDeadline = ref('')
const loading = ref(false)
const submitting = ref(false)
const error = ref('')
const showConfirm = ref(false)

// Lấy thời gian đóng đơn hiện tại
async function fetchCurrentDeadline() {
  loading.value = true
  error.value = ''
  
  try {
    const response = await api.get('/api/hq/orders/deadline')
    currentDeadline.value = response.data.orderDeadlineAt || ''
  } catch (err) {
    console.error('Lỗi khi lấy thời gian đóng đơn:', err)
    error.value = 'Không thể tải thông tin thời gian đóng đơn.'
  } finally {
    loading.value = false
  }
}

// Hàm đăng ký thực tế (gọi từ modal xác nhận)
async function onConfirmRegister() {
  if (!newDeadline.value) return
  submitting.value = true
  try {
    await api.post(`/api/hq/orders/deadline?time=${newDeadline.value}`)
    currentDeadline.value = newDeadline.value
    newDeadline.value = ''
    emit('register', currentDeadline.value)
    toast.success('Thời gian đóng đơn đã được đăng ký thành công.')
    showConfirm.value = false
  } catch (err) {
    console.error('Lỗi khi đăng ký thời gian đóng đơn:', err)
    toast.error('Đăng ký thời gian đóng đơn thất bại. Vui lòng thử lại.')
  } finally {
    submitting.value = false
  }
}

watch(() => props.modelValue, (val) => {
  if (val) {
    newDeadline.value = ''
    fetchCurrentDeadline()
  }
})
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.18);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
}
.modal-content {
  background: #fff;
  border-radius: 16px;
  padding: 36px 38px 28px 38px;
  min-width: 400px;
  max-width: 95vw;
  box-shadow: 0 8px 32px 0 rgba(0,0,0,0.13);
  animation: modalPop 0.18s cubic-bezier(.4,1.6,.6,1) 1;
  position: relative;
}
@keyframes modalPop {
  0% { transform: scale(0.97); opacity: 0.5; }
  100% { transform: scale(1); opacity: 1; }
}
.modal-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
}
.modal-icon-img {
  width: 28px;
  height: 28px;
  margin-right: 2px;
}
.modal-title {
  font-size: 1.1rem;
  font-weight: 700;
  color: #222;
}
.modal-close {
  margin-left: auto;
  background: none;
  border: none;
  font-size: 1.6rem;
  color: #888;
  cursor: pointer;
  padding: 0 4px;
}
.modal-desc {
  color: #676970;
  font-size: 0.8rem;
  margin-top: 15px;
  margin-bottom: 18px;
}
.modal-divider {
  border: none;
  border-top: 1.5px solid #e6e8ef;
  margin: 16px 0 18px 0;
}

.loading-section {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 40px 20px;
  color: #6c6f7a;
  font-size: 1.05rem;
}
.loading-spinner {
  width: 20px;
  height: 20px;
  border: 2px solid #e6e8ef;
  border-top: 2px solid #2257e7;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}
@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.error-section {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 20px;
  background: #fef2f2;
  border-radius: 8px;
  margin-bottom: 20px;
}
.error-icon {
  font-size: 1.2rem;
  color: #dc2626;
}
.error-text {
  color: #dc2626;
  font-size: 1.05rem;
  flex: 1;
}
.btn-retry {
  background: #dc2626;
  color: white;
  border: none;
  padding: 6px 12px;
  border-radius: 6px;
  font-size: 0.9rem;
  cursor: pointer;
}
.btn-retry:hover {
  background: #b91c1c;
}

.modal-section {
  margin-bottom: 18px;
}
.section-label {
  font-size: 0.88rem;
  font-weight: 600;
  margin-bottom: 8px;
  color: #222;
}
.current-deadline-box {
  background: #f4f8fd;
  border-radius: 12px;
  padding: 16px 18px;
  display: flex;
  align-items: center;
  gap: 12px;
}
.clock-img {
  width: 22px;
  height: 22px;
  margin-right: 2px;
}
.current-deadline-text {
  font-size: 0.95rem;
  font-weight: 500;
  color: #222;
}
.badge {
  background: #e3fbe7;
  color: #1a7f37;
  border-radius: 12px;
  padding: 3px 13px;
  font-size: 0.85rem;
  font-weight: 600;
  margin-left: auto;
}
.badge-empty {
  background: #f3f4f6;
  color: #6b7280;
}
.deadline-input {
  width: 160px;
  padding: 8px 12px;
  font-size: 1rem;
  border: 1.5px solid #e0e4ea;
  border-radius: 7px;
  margin-bottom: 8px;
  margin-top: 4px;
}
.deadline-input:disabled {
  background: #f9fafb;
  color: #9ca3af;
  cursor: not-allowed;
}
.modal-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  margin-top: 28px;
}
.btn {
  padding: 8px 0;
  min-width: 140px;
  border: none;
  border-radius: 8px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}
.btn-primary {
  background: #a9c8ff;
  color: #2257e7;
}
.btn-primary:enabled {
  background: #2257e7;
  color: #fff;
}
.btn-primary:disabled {
  background: #e6eaf2;
  color: #b0b6c2;
  cursor: not-allowed;
}
.btn-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid transparent;
  border-top: 2px solid currentColor;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}
.confirm-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.18);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 3000;
}
.confirm-modal {
  background: #fff;
  border-radius: 18px;
  min-width: 320px;
  box-shadow: 0 4px 16px 0 rgba(0,0,0,0.10);
  padding: 10px 0 20px 0;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  position: relative;
}
.confirm-header {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 20px 20px 0 20px;
}
.confirm-emoji {
  font-size: 1.4rem;
  margin-right: 2px;
  line-height: 1;
}
.confirm-title {
  font-size: 1rem;
  font-weight: 700;
  color: #4066fa;
  margin-left: 5px;
  letter-spacing: -0.5px;
}
.confirm-close {
  margin-left: auto;
  background: none;
  border: none;
  font-size: 1.25rem;
  color: #888;
  cursor: pointer;
  padding: 0 4px;
  line-height: 1;
}
.confirm-body {
  padding: 16px 20px 0 20px;
}
.confirm-message {
  background: #eaf2ff;
  color: #222;
  border-radius: 10px;
  padding: 16px 20px 12px 20px;
  text-align: center;
  font-size: 0.9rem;
  margin-bottom: 0;
}
.confirm-actions {
    display: flex;
    gap: 12px;
    justify-content: center;
    margin-top: 24px;
    width: 100%;
    padding-right: 18px;
}
.btn-cancel {
  background: #f5f6fa;
  color: #222;
  border: none;
  border-radius: 12px;
  font-size: 0.8rem;
  font-weight: 600;
  padding: 9px 0;
  min-width: 80px;
  cursor: pointer;
  transition: background 0.2s;
}
.btn-cancel:hover:not(:disabled) {
  background: #e2e4ea;
}
.btn-main {
  background: #4066fa;
  color: #fff;
  border: none;
  border-radius: 12px;
  font-size: 0.8rem;
  font-weight: 600;
  padding: 9px 0;
  min-width: 80px;
  cursor: pointer;
  transition: background 0.2s;
}
.btn-main:disabled {
  background: #bcd2fa;
  color: #fff;
  cursor: not-allowed;
}
</style>
