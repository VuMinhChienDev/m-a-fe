<template>
  <div class="delivery-registration-container">
    <!-- Hiển thị danh sách -->
    <div v-if="!showForm">
      <div class="header">
        <h2 class="title">Danh sách thông tin giao hàng hoàn tất</h2>
        
        <!-- Bộ lọc khoảng thời gian -->
        <div class="date-filter">
          <div class="date-inputs">
            <div class="date-input-group">
              <label for="startDate">Tháng bắt đầu:</label>
              <input 
                id="startDate"
                type="month" 
                v-model="startYearMonth" 
                @change="validateDateRange"
                class="date-input"
              />
            </div>
            <div class="date-input-group">
              <label for="endDate">Tháng kết thúc:</label>
              <input 
                id="endDate"
                type="month" 
                v-model="endYearMonth" 
                @change="validateDateRange"
                class="date-input"
              />
            </div>
            <button 
              class="search-btn"
              @click="fetchDeliveryList"
              :disabled="loading"
            >
              Tìm kiếm
            </button>
          </div>
          <div v-if="dateError" class="date-error">
            {{ dateError }}
          </div>
        </div>
      </div>
      
      <div class="table-container">
        <table class="delivery-table">
          <thead>
            <tr>
              <th>STT</th>
              <th>Mã đơn hàng</th>
              <th>Tổng tiền</th>
              <th>Ngày yêu cầu</th>
              <th>Ngày giao hàng mong muốn</th>
              <th>Ngày giao hàng</th>
              <th>Chỉnh sửa</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td colspan="9" class="loading-cell">
                Đang tải dữ liệu...
              </td>
            </tr>
            <tr v-else-if="deliveryList.length === 0">
              <td colspan="9" class="empty-cell">
                Không có thông tin giao hàng hoàn tất.
              </td>
            </tr>
            <tr v-else v-for="(item, index) in deliveryList" :key="item.purchaseOrderId">
              <td>{{ index + 1 }}</td>
              <td>{{ item.purchaseOrderCode }}</td>
              <td>{{ formatCurrency(item.totalAmount) }}</td>
              <td>{{ formatDate(item.processedAt) }}</td>
              <td>{{ formatDate(item.requestedDeliveryDate) }}</td>
              <td>{{ item.deliveredDay ? item.deliveredYear + item.deliveredMonth + item.deliveredDay : '-' }}</td>
              <td>
                <button 
                  class="modify-btn"
                  :class="{ 'disabled': item.deliveryInfoId !== null }"
                  :disabled="item.deliveryInfoId !== null"
                  @click="handleModify(item)"
                >
                  {{ item.deliveryInfoId !== null ? 'Không thể chỉnh sửa' : 'Chỉnh sửa' }}
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    
    <!-- Form chỉnh sửa -->
    <DeliveryModifyForm 
      v-if="showForm"
      :purchaseOrderId="selectedOrderId"
      @back="handleBack"
      @success="handleSuccess"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '@/lib/api'
import DeliveryModifyForm from './DeliveryModifyForm.vue'

const emit = defineEmits(['modify-delivery'])

const deliveryList = ref([])
const loading = ref(false)
const showForm = ref(false)
const selectedOrderId = ref(null)

// Trạng thái liên quan đến ngày
const startYearMonth = ref('')
const endYearMonth = ref('')
const dateError = ref('')

// Lấy năm-tháng hiện tại ở định dạng YYYY-MM (cho input type="month")
const getCurrentYearMonth = () => {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  return `${year}-${month}`
}

// Chuyển định dạng YYYY-MM thành YYYYMM cho API
const formatYearMonthForApi = (yearMonth) => {
  return yearMonth.replace('-', '')
}

// Kiểm tra tính hợp lệ của khoảng thời gian
const validateDateRange = () => {
  dateError.value = ''
  
  if (!startYearMonth.value || !endYearMonth.value) {
    return
  }
  
  const start = new Date(startYearMonth.value + '-01')
  const end = new Date(endYearMonth.value + '-01')
  
  if (start > end) {
    dateError.value = 'Tháng bắt đầu phải trước tháng kết thúc.'
    return
  }
  
  // Kiểm tra giới hạn 6 tháng
  const monthDiff = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth())
  if (monthDiff > 5) {
    dateError.value = 'Chỉ có thể tra cứu tối đa 6 tháng.'
    return
  }
}

// Hàm gọi API
const fetchDeliveryList = async () => {
  // Kiểm tra tính hợp lệ của ngày
  validateDateRange()
  if (dateError.value) {
    return
  }
  
  loading.value = true
  try {
    // Chuyển định dạng YYYY-MM thành YYYYMM để gọi API
    const startParam = formatYearMonthForApi(startYearMonth.value)
    const endParam = formatYearMonthForApi(endYearMonth.value)
    const queryParams = `startYearMonth=${startParam}&endYearMonth=${endParam}`
    const response = await api.get(`/api/supplier/delivery-info/orders/completed?${queryParams}`)
    deliveryList.value = response.data || []
  } catch (error) {
    console.error('Lỗi khi tải danh sách giao hàng hoàn tất:', error)
    deliveryList.value = []
  } finally {
    loading.value = false
  }
}

// Định dạng tiền tệ
const formatCurrency = (amount) => {
  return new Intl.NumberFormat('ko-KR', {
    style: 'currency',
    currency: 'KRW'
  }).format(amount)
}

// Định dạng ngày
const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).replace(/\./g, '.').replace(/\s/g, '')
}

// Xử lý nút chỉnh sửa
const handleModify = (item) => {
  if (item.deliveredDay !== null) {
    return // Không thể chỉnh sửa nếu đã giao hàng
  }
  selectedOrderId.value = item.purchaseOrderId
  showForm.value = true
}

// Quay lại từ form
const handleBack = () => {
  showForm.value = false
  selectedOrderId.value = null
}

// Khi chỉnh sửa thành công
const handleSuccess = () => {
  showForm.value = false
  selectedOrderId.value = null
  // Làm mới danh sách
  fetchDeliveryList()
}

// Tải dữ liệu khi component được mount
onMounted(() => {
  // Đặt giá trị ban đầu là tháng hiện tại
  const currentMonth = getCurrentYearMonth()
  startYearMonth.value = currentMonth
  endYearMonth.value = currentMonth
  
  fetchDeliveryList()
})
</script>

<style scoped>
.delivery-form-container {
  padding: 24px;
  background: #fff;
  border-radius: 8px;
  max-width: 1200px;
  margin: 0 auto;
}

.header {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 32px;
  padding-bottom: 16px;
  border-bottom: 1px solid #e9ecef;
  justify-content: space-between;
}

.back-btn {
  background: #6c757d;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.875rem;
  transition: background-color 0.2s;
}

.back-btn:hover {
  background: #5a6268;
}

.title {
  font-size: 1.5rem;
  font-weight: 600;
  color: #212529;
  margin: 0;
}

.loading {
  text-align: center;
  padding: 40px;
  color: #6c757d;
}

.order-info-section,
.delivery-info-section,
.product-section {
  margin-bottom: 32px;
}

.order-info-section h3,
.delivery-info-section h3,
.product-section h3 {
  font-size: 1.25rem;
  font-weight: 600;
  color: #212529;
  margin-bottom: 16px;
}

.order-info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 16px;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.info-item label {
  font-weight: 500;
  color: #495057;
  font-size: 0.875rem;
}

.info-item span {
  color: #212529;
  font-weight: 600;
}

.delivery-info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 16px;
}

.input-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.input-group label {
  font-weight: 500;
  color: #495057;
  font-size: 0.875rem;
}

.form-input {
  padding: 12px;
  border: 1px solid #ced4da;
  border-radius: 4px;
  font-size: 1rem;
  transition: border-color 0.2s;
}

.form-input:focus {
  outline: none;
  border-color: #007bff;
  box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.25);
}

.product-table-container {
  overflow-x: auto;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  margin-bottom: 16px;
}

.product-table {
  width: 100%;
  border-collapse: collapse;
  background: #fff;
}

.product-table th {
  background: #f8f9fa;
  padding: 16px 12px;
  text-align: center;
  font-weight: 600;
  color: #495057;
  border-bottom: 1px solid #e9ecef;
}

.product-table td {
  padding: 16px 12px;
  text-align: center;
  border-bottom: 1px solid #e9ecef;
  color: #212529;
}

.quantity-input {
  width: 80px;
  padding: 8px;
  border: 1px solid #ced4da;
  border-radius: 4px;
  text-align: center;
}

.quantity-input:focus {
  outline: none;
  border-color: #007bff;
}

.total-section {
  display: flex;
  justify-content: flex-end;
  padding: 16px;
  background: #f8f9fa;
  border-radius: 8px;
}

.total-amount {
  font-size: 1.25rem;
  color: #212529;
}

.action-section {
  display: flex;
  justify-content: center;
  padding-top: 24px;
}

.modify-btn {
  background: #ffc107;
  color: #212529;
  border: none;
  padding: 12px 32px;
  border-radius: 4px;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;
}

.modify-btn:hover:not(:disabled) {
  background: #e0a800;
}

.modify-btn:disabled {
  background: #6c757d;
  color: #fff;
  cursor: not-allowed;
}

@media (max-width: 768px) {
  .delivery-form-container {
    padding: 16px;
  }
  
  .delivery-info-grid,
  .order-info-grid {
    grid-template-columns: 1fr;
  }
  
  .product-table th,
  .product-table td {
    padding: 12px 8px;
    font-size: 0.875rem;
  }
}
</style>