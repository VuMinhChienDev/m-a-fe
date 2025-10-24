<template>
  <div class="delivery-form-container">
    <div class="header">
      <h2 class="title">Đăng ký thông tin giao hàng</h2>
      <button class="back-btn" @click="$emit('back')">
        ← Quay lại danh sách
      </button>
    </div>

    <div v-if="loading" class="loading">
      Đang tải dữ liệu...
    </div>

    <div v-else-if="orderData" class="form-content">
      <!-- Thông tin đơn hàng -->
      <div class="order-info-section">
        <h3>Thông tin đơn hàng</h3>
        <div class="order-info-grid">
          <div class="info-item">
            <label>Mã đơn hàng</label>
            <span>{{ orderData.purchaseOrderCode }}</span>
          </div>
          <div class="info-item">
            <label>Ngày giao hàng yêu cầu</label>
            <span>{{ formatDate(orderData.requestedDeliveryDate) }}</span>
          </div>
        </div>
      </div>

      <!-- Nhập thông tin giao hàng -->
      <div class="delivery-info-section">
        <h3>Thông tin giao hàng</h3>
        <div class="delivery-info-grid">
          <div class="input-group">
            <label for="expectedDate">Ngày giao hàng dự kiến *</label>
            <input
              id="expectedDate"
              type="date"
              v-model="deliveryInfo.expectedDate"
              class="form-input"
              required
            />
          </div>
          <div class="input-group">
            <label for="deliveryCompany">Tên công ty vận chuyển *</label>
            <input
              id="deliveryCompany"
              type="text"
              v-model="deliveryInfo.deliveryCompanyName"
              placeholder="Nhập tên công ty vận chuyển"
              class="form-input"
              required
            />
          </div>
          <div class="input-group">
            <label for="vehicleNumber">Số xe</label>
            <input
              id="vehicleNumber"
              type="text"
              v-model="deliveryInfo.vehicleNumber"
              placeholder="Nhập số xe"
              class="form-input"
            />
          </div>
          <div class="input-group">
            <label for="trackingNumber">Mã vận đơn</label>
            <input
              id="trackingNumber"
              type="text"
              v-model="deliveryInfo.trackingNumber"
              placeholder="Nhập mã vận đơn"
              class="form-input"
            />
          </div>
        </div>
      </div>

      <!-- Danh sách sản phẩm -->
      <div class="product-section">
        <h3>Danh sách sản phẩm</h3>
        <div class="product-table-container">
          <table class="product-table">
            <thead>
              <tr>
                <th>Tên sản phẩm</th>
                <th>Đơn vị</th>
                <th>Đơn giá</th>
                <th>Số lượng</th>
                <th>Tổng tiền</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="product in productList" :key="product.productId">
                <td>{{ product.productName }}</td>
                <td>{{ product.purchaseUnit }}</td>
                <td>{{ formatCurrency(product.purchasePrice) }}</td>
                <td>
                  <input
                    type="number"
                    v-model.number="product.quantity"
                    min="0"
                    class="quantity-input"
                    @input="updateTotalAmount"
                  />
                </td>
                <td>{{ formatCurrency(product.purchasePrice * product.quantity) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        
        <div class="total-section">
          <div class="total-amount">
            <strong>Tổng tiền: {{ formatCurrency(totalAmount) }}</strong>
          </div>
        </div>
      </div>

      <!-- Nút đăng ký -->
      <div class="action-section">
        <button 
          class="register-btn"
          @click="submitDeliveryInfo"
          :disabled="submitting || !isFormValid"
        >
          {{ submitting ? 'Đang đăng ký...' : 'Đăng ký' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import api from '@/lib/api'
import { useToast } from "@/composables/useToast";

const toast = useToast()

const props = defineProps({
  purchaseOrderId: {
    type: Number,
    required: true
  }
})

const emit = defineEmits(['back', 'success'])

const loading = ref(false)
const submitting = ref(false)
const orderData = ref(null)
const productList = ref([])

const deliveryInfo = ref({
  expectedDate: '',
  deliveryCompanyName: '',
  vehicleNumber: '',
  trackingNumber: ''
})

// Tính tổng tiền
const totalAmount = computed(() => {
  return productList.value.reduce((sum, product) => {
    return sum + (product.purchasePrice * product.quantity)
  }, 0)
})

// Kiểm tra tính hợp lệ của form
const isFormValid = computed(() => {
  return deliveryInfo.value.expectedDate && 
         deliveryInfo.value.deliveryCompanyName &&
         productList.value.length > 0
})

// Lấy thông tin đơn hàng
const fetchOrderData = async () => {
  loading.value = true
  try {
    const response = await api.get(`/api/supplier/delivery-info/order/${props.purchaseOrderId}`)
    orderData.value = response.data
    productList.value = response.data.productList || []
  } catch (error) {
    console.error('Lỗi khi lấy thông tin đơn hàng:', error)
    toast.error('Không thể tải thông tin đơn hàng.')
  } finally {
    loading.value = false
  }
}

// Cập nhật tổng tiền (khi thay đổi số lượng)
const updateTotalAmount = () => {
  // computed tự động tính toán nên không cần logic bổ sung
}

// Đăng ký thông tin giao hàng
const submitDeliveryInfo = async () => {
  if (!isFormValid.value) {
    toast.warning('Vui lòng nhập đầy đủ các trường bắt buộc.')
    return
  }

  submitting.value = true
  try {
    const requestData = {
      purchaseOrderId: props.purchaseOrderId,
      totalAmount: totalAmount.value,
      expectedDate: deliveryInfo.value.expectedDate,
      deliveryCompanyName: deliveryInfo.value.deliveryCompanyName,
      vehicleNumber: deliveryInfo.value.vehicleNumber,
      trackingNumber: deliveryInfo.value.trackingNumber,
      items: productList.value.map(product => ({
        productId: product.productId,
        quantity: product.quantity
      }))
    }

    console.log('Dữ liệu yêu cầu đăng ký thông tin giao hàng:', requestData)

    await api.post('/api/supplier/delivery-infos', requestData)
    toast.success('Thông tin giao hàng đã được đăng ký thành công.')
    emit('success')
  } catch (error) {
    console.error('Lỗi khi đăng ký thông tin giao hàng:', error)
    toast.error('Không thể đăng ký thông tin giao hàng.')
  } finally {
    submitting.value = false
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

onMounted(() => {
  fetchOrderData()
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

.register-btn {
  background: #007bff;
  color: white;
  border: none;
  padding: 12px 32px;
  border-radius: 4px;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;
}

.register-btn:hover:not(:disabled) {
  background: #0056b3;
}

.register-btn:disabled {
  background: #6c757d;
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