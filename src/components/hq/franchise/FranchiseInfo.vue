<template>
  <div class="franchise-info">
    <!-- Trạng thái đang tải -->
    <div v-if="loading" class="loading-container">
      <div class="loading-spinner"></div>
      <p>Đang tải thông tin chi nhánh...</p>
    </div>

    <!-- Trạng thái lỗi -->
    <div v-else-if="error" class="error-container">
      <div class="error-icon">⚠️</div>
      <h3>Không thể tải thông tin</h3>
      <p>{{ error }}</p>
      <button @click="fetchFranchiseInfo" class="retry-btn">Thử lại</button>
    </div>

    <!-- Trạng thái chưa chọn chi nhánh -->
    <div v-else-if="!selectedFranchiseId" class="no-selection">
      <div class="no-selection-icon">🏪</div>
      <h3>Vui lòng chọn chi nhánh</h3>
      <p>Chọn một chi nhánh từ danh sách bên trái để xem thông tin chi tiết.</p>
    </div>

    <!-- Nội dung thông tin chi nhánh -->
    <div v-else-if="franchiseData" class="franchise-content">
      <div class="franchise-header">
        <div class="franchise-title">
          <h2>{{ franchiseData.name }}</h2>
          <span class="franchise-code">{{ franchiseData.code }}</span>
          <span class="status-badge" :class="{ active: franchiseData.isActive, inactive: !franchiseData.isActive }">
            {{ franchiseData.isActive ? 'Đang hoạt động' : 'Ngừng hoạt động' }}
          </span>
        </div>
        <button class="btn btn-primary edit-btn-top" @click="openEditModal">Chỉnh sửa thông tin</button>
      </div>

      <div class="info-grid">
        <!-- Thông tin cơ bản -->
        <div class="info-card">
          <h3 class="card-title">Thông tin cơ bản</h3>
          <div class="info-rows">
            <div class="info-row">
              <span class="label">Tên chi nhánh</span>
              <span class="value">{{ franchiseData.name }}</span>
            </div>
            <div class="info-row">
              <span class="label">Mã chi nhánh</span>
              <span class="value">{{ franchiseData.code }}</span>
            </div>
            <div class="info-row">
              <span class="label">Mã số doanh nghiệp</span>
              <span class="value">{{ franchiseData.businessNumber }}</span>
            </div>
            <div class="info-row">
              <span class="label">Tên người đại diện</span>
              <span class="value">{{ franchiseData.ownerName }}</span>
            </div>
            <div class="info-row">
              <span class="label">Số điện thoại</span>
              <span class="value">{{ franchiseData.phone }}</span>
            </div>
            <div class="info-row">
              <span class="label">Ngày ký hợp đồng</span>
              <span class="value">{{ formatDate(franchiseData.signedAt) }}</span>
            </div>
          </div>
        </div>

        <!-- Thông tin địa chỉ -->
        <div class="info-card">
          <h3 class="card-title">Thông tin địa chỉ</h3>
          <div class="info-rows">
            <div class="info-row">
              <span class="label">Mã bưu điện</span>
              <span class="value">{{ franchiseData.zipcode }}</span>
            </div>
            <div class="info-row">
              <span class="label">Địa chỉ cơ bản</span>
              <span class="value">{{ franchiseData.address }}</span>
            </div>
            <div class="info-row" v-if="franchiseData.addressDetail">
              <span class="label">Địa chỉ chi tiết</span>
              <span class="value">{{ franchiseData.addressDetail }}</span>
            </div>
          </div>
        </div>

        <!-- Trạng thái hoạt động -->
        <div class="info-card">
          <h3 class="card-title">Trạng thái hoạt động</h3>
          <div class="info-rows">
            <div class="info-row">
              <span class="label">Trạng thái hoạt động</span>
              <span class="value">
                <span class="status-indicator" :class="{ active: franchiseData.isActive, inactive: !franchiseData.isActive }">
                  {{ franchiseData.isActive ? 'Đang hoạt động' : 'Ngừng hoạt động' }}
                </span>
              </span>
            </div>
            <div class="info-row">
              <span class="label">Thời hạn hợp đồng</span>
              <span class="value">{{ formatDate(franchiseData.signedAt) }} ~ </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal chỉnh sửa thông tin -->
    <div v-if="showEditModal" class="modal-overlay">
      <div class="modal-content modal-content-grid">
        <h2>Chỉnh sửa thông tin chi nhánh</h2>
        <form @submit.prevent="submitEdit">
          <div class="modal-form-grid">
            <div class="modal-form-group">
              <label>Tên chi nhánh</label>
              <input v-model="editForm.name" required />
            </div>
            <div class="modal-form-group">
              <label>Mã bưu điện</label>
              <input v-model="editForm.zipcode" required />
            </div>
            <div class="modal-form-group">
              <label>Địa chỉ cơ bản</label>
              <input v-model="editForm.address" required />
            </div>
            <div class="modal-form-group">
              <label>Địa chỉ chi tiết</label>
              <input v-model="editForm.addressDetail" />
            </div>
            <div class="modal-form-group">
              <label>Mã số doanh nghiệp</label>
              <input v-model="editForm.businessNumber" required />
            </div>
            <div class="modal-form-group">
              <label>Số điện thoại</label>
              <input v-model="editForm.phone" required />
            </div>
            <div class="modal-form-group">
              <label>Ngày ký hợp đồng</label>
              <input v-model="editForm.signedAt" type="date" required />
            </div>
            <div class="modal-form-group">
              <label>Trạng thái hoạt động</label>
              <select v-model="editForm.isActive">
                <option :value="true">Đang hoạt động</option>
                <option :value="false">Ngừng hoạt động</option>
              </select>
            </div>
          </div>
          <div class="modal-actions">
            <button type="submit" class="btn btn-primary">Lưu</button>
            <button type="button" class="btn btn-secondary" @click="closeEditModal">Hủy</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue'
import api from '@/lib/api'
import { useToast } from '@/composables/useToast'

const props = defineProps({
  selectedFranchiseId: {
    type: [String, Number],
    default: null
  }
})

const franchiseData = ref(null)
const loading = ref(false)
const error = ref(null)
const toast = useToast();

// Trạng thái liên quan đến modal chỉnh sửa
const showEditModal = ref(false)
const editForm = ref({
  name: '',
  address: '',
  addressDetail: '',
  zipcode: '',
  businessNumber: '',
  phone: '',
  signedAt: '',
  isActive: true
})

const openEditModal = () => {
  if (!franchiseData.value) return
  editForm.value = {
    name: franchiseData.value.name || '',
    address: franchiseData.value.address || '',
    addressDetail: franchiseData.value.addressDetail || '',
    zipcode: franchiseData.value.zipcode || '',
    businessNumber: franchiseData.value.businessNumber || '',
    phone: franchiseData.value.phone || '',
    signedAt: franchiseData.value.signedAt ? franchiseData.value.signedAt.slice(0, 10) : '',
    isActive: franchiseData.value.isActive
  }
  showEditModal.value = true
}
const closeEditModal = () => {
  showEditModal.value = false
}

const submitEdit = async () => {
  try {
    await api.put(`/api/hq/franchise/${props.selectedFranchiseId}/update`, {
      ...editForm.value
    })
    toast.success('Thông tin chi nhánh đã được chỉnh sửa thành công.')
    showEditModal.value = false
    fetchFranchiseInfo()
  } catch (err) {
    toast.error('Chỉnh sửa thất bại: ' + (err.response?.data?.message || err.message))
  }
}

const fetchFranchiseInfo = async () => {
  if (!props.selectedFranchiseId) {
    franchiseData.value = null
    return
  }

  loading.value = true
  error.value = null

  try {
    const response = await api.get(`/api/hq/franchise/${props.selectedFranchiseId}`)
    franchiseData.value = response.data
  } catch (err) {
    console.error('Lỗi khi tải thông tin chi nhánh:', err)
    error.value = err.response?.data?.message || 'Không thể tải thông tin chi nhánh.'
    franchiseData.value = null
  } finally {
    loading.value = false
  }
}

const formatDate = (dateString) => {
  if (!dateString) return '-'
  const date = new Date(dateString)
  return date.toLocaleDateString('vi-VN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

// Theo dõi thay đổi trong selectedFranchiseId
watch(() => props.selectedFranchiseId, fetchFranchiseInfo, { immediate: true })

onMounted(() => {
  if (props.selectedFranchiseId) {
    fetchFranchiseInfo()
  }
})
</script>

<style scoped>
.franchise-info {
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 30px;
}

/* Loading State */
.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 300px;
  color: #6c757d;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid #f3f3f3;
  border-top: 3px solid #667eea;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 16px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* Error State */
.error-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 300px;
  text-align: center;
}

.error-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.error-container h3 {
  color: #dc3545;
  margin-bottom: 8px;
}

.error-container p {
  color: #6c757d;
  margin-bottom: 16px;
}

.retry-btn {
  background: #667eea;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
}

.retry-btn:hover {
  background: #5a6fd8;
}

/* No Selection State */
.no-selection {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 300px;
  text-align: center;
  color: #6c757d;
}

.no-selection-icon {
  font-size: 64px;
  margin-bottom: 16px;
  opacity: 0.5;
}

.no-selection h3 {
  margin-bottom: 8px;
  color: #495057;
}

/* Franchise Content */
.franchise-content {
  flex: 1;
  overflow-y: auto;
}

.franchise-header {
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid #e9ecef;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.franchise-title {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.franchise-title h2 {
  margin: 0;
  color: #212529;
  font-size: 1.5rem;
  font-weight: 600;
}

.franchise-code {
  background: #f8f9fa;
  color: #6c757d;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 0.875rem;
  font-family: monospace;
}

.status-badge {
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 500;
}

.status-badge.active {
  background: #d4edda;
  color: #155724;
}

.status-badge.inactive {
  background: #f8d7da;
  color: #721c24;
}

/* Info Grid */
.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
  margin-bottom: 24px;
}

.info-card {
  background: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  padding: 20px;
}

.card-title {
  margin: 0 0 16px 0;
  color: #495057;
  font-size: 1.1rem;
  font-weight: 600;
  padding-bottom: 8px;
  border-bottom: 2px solid #667eea;
}

.info-rows {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
}

.info-row .label {
  color: #6c757d;
  font-size: 15px;
  font-weight: 500;
  min-width: 100px;
}

.info-row .value {
  color: #212529;
  font-size: 15px;
  font-weight: 400;
  text-align: right;
  flex: 1;
  word-break: break-all;
}

.status-indicator {
  padding: 3px 8px;
  border-radius: 8px;
  font-size: 0.75rem;
  font-weight: 500;
}

.status-indicator.active {
  background: #d4edda;
  color: #155724;
}

.status-indicator.inactive {
  background: #f8d7da;
  color: #721c24;
}

/* Action Buttons */
.action-buttons {
  display: flex;
  gap: 12px;
  padding-top: 16px;
  border-top: 1px solid #e9ecef;
  flex-wrap: wrap;
}

.btn {
  padding: 7px 17px;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-primary {
  background: #4061f3;
  color: white;
}

.btn-primary:hover {
  background: #374fd9;
}


/* Responsive */
@media (max-width: 768px) {
  .info-grid {
    grid-template-columns: 1fr;
  }
  
  .franchise-title {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  
  .action-buttons {
    flex-direction: column;
  }
  
  .btn {
    width: 100%;
  }
}

.modal-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.25);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}
.modal-content {
  background: #fff;
  border-radius: 18px;
  padding: 32px 32px 20px 32px;
  min-width: 680px;
  max-width: 95vw;
  box-shadow: 0 8px 32px 0 rgba(0,0,0,0.13);
  animation: modalPop 0.18s cubic-bezier(.4,1.6,.6,1) 1;
}
@keyframes modalPop {
  0% { transform: scale(0.97); opacity: 0.5; }
  100% { transform: scale(1); opacity: 1; }
}
.modal-content h2 {
  margin-top: 0;
  margin-bottom: 22px;
  font-size: 1.35rem;
  color: #222;
  font-weight: 700;
  letter-spacing: -1px;
}
.modal-form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18px 30px;
}
.modal-form-group {
  display: flex;
  flex-direction: column;
}
.modal-form-group label {
  font-size: 1rem;
  color: #333;
  font-weight: 600;
  margin-bottom: 6px;
  letter-spacing: -0.5px;
}
.modal-form-group input,
.modal-form-group select {
  padding: 10px 14px;
  border: 1.5px solid #e0e4ea;
  border-radius: 7px;
  font-size: 0.9rem;
  background: #f8fafd;
  transition: border 0.2s, box-shadow 0.2s;
  text-align: left;
}
.modal-form-group input:focus,
.modal-form-group select:focus {
  border: 1.5px solid #4061f3;
  outline: none;
  background: #fff;
  box-shadow: 0 0 0 2px #e6eaff;
}
.modal-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  margin-top: 28px;
}
.edit-btn-top {
  height: 33px;
  align-self: flex-start;
  margin-left: 16px;
}
</style>