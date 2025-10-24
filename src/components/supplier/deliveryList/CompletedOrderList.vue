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
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND'
  }).format(amount)
}

// Định dạng ngày
const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString('vi-VN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).replace(/\//g, '/')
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
.delivery-registration-container {
  padding: 24px;
  background: #fff;
  border-radius: 8px;
}

.header {
  margin-bottom: 24px;
}

.title {
  font-size: 1.5rem;
  font-weight: 600;
  color: #212529;
  margin: 0 0 16px 0;
}

/* 날짜 필터 스타일 */
.date-filter {
  margin-bottom: 16px;
}

.date-inputs {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.date-input-group {
  display: flex;
  align-items: center;
  gap: 8px;
}

.date-input-group label {
  font-size: 0.875rem;
  font-weight: 500;
  color: #495057;
  white-space: nowrap;
}

.date-input {
  padding: 8px 12px;
  border: 1px solid #ced4da;
  border-radius: 4px;
  font-size: 0.875rem;
  color: #495057;
  background: #fff;
}

.date-input:focus {
  outline: none;
  border-color: #007bff;
  box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.25);
}

.search-btn {
  background: #28a745;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 4px;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;
}

.search-btn:hover:not(:disabled) {
  background: #218838;
}

.search-btn:disabled {
  background: #6c757d;
  cursor: not-allowed;
}

.date-error {
  color: #dc3545;
  font-size: 0.875rem;
  margin-top: 8px;
}

.table-container {
  overflow-x: auto;
  border: 1px solid #e9ecef;
  border-radius: 8px;
}

.delivery-table {
  width: 100%;
  border-collapse: collapse;
  background: #fff;
}

.delivery-table th {
  background: #f8f9fa;
  padding: 16px 12px;
  text-align: center;
  font-weight: 600;
  color: #495057;
  border-bottom: 1px solid #e9ecef;
  white-space: nowrap;
}

.delivery-table td {
  padding: 16px 12px;
  text-align: center;
  border-bottom: 1px solid #e9ecef;
  color: #212529;
}

.delivery-table tbody tr:hover {
  background: #f8f9fa;
}

.delivery-table tbody tr:last-child td {
  border-bottom: none;
}

.modify-btn {
  background: #ffc107;
  color: #212529;
  border: none;
  padding: 8px 16px;
  border-radius: 4px;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;
}

.modify-btn:hover:not(:disabled) {
  background: #e0a800;
}

.modify-btn.disabled {
  background: #6c757d;
  color: #fff;
  cursor: not-allowed;
}

.modify-btn:disabled {
  cursor: not-allowed;
}

.loading-cell,
.empty-cell {
  padding: 40px 20px;
  text-align: center;
  color: #6c757d;
  font-style: italic;
}

/* 반응형 디자인 */
@media (max-width: 768px) {
  .delivery-registration-container {
    padding: 16px;
  }
  
  .date-inputs {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }
  
  .date-input-group {
    justify-content: space-between;
  }
  
  .delivery-table th,
  .delivery-table td {
    padding: 12px 8px;
    font-size: 0.875rem;
  }
  
  .modify-btn {
    padding: 6px 12px;
    font-size: 0.75rem;
  }
}
</style>