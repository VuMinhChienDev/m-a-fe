
<template>
  <div class="delivery-registration-container">
    <div v-if="!showForm">
      <div class="header">
        <h2 class="title">Danh sách đơn hàng cần đăng ký giao hàng</h2>
        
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
              <th>Tổng tiền đơn hàng</th>
              <th>Ngày yêu cầu đơn hàng</th>
              <th>Ngày giao hàng mong muốn</th>
              <th>Đăng ký giao hàng</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td colspan="6" class="loading-cell">
                Đang tải dữ liệu...
              </td>
            </tr>
            <tr v-else-if="deliveryList.length === 0">
              <td colspan="6" class="empty-cell">
                Không có đơn hàng nào cần đăng ký giao hàng.
              </td>
            </tr>
            <tr v-else v-for="(item, index) in deliveryList" :key="item.purchaseOrderId">
              <td>{{ index + 1 }}</td>
              <td>{{ item.purchaseOrderCode }}</td>
              <td>{{ formatCurrency(item.totalAmount) }}</td>
              <td>{{ formatDate(item.processedAt) }}</td>
              <td>{{ formatDate(item.requestedDeliveryDate) }}</td>
              <td>
                <button 
                  class="register-btn"
                  @click="handleRegister(item)"
                >
                  Đăng ký
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    
    <DeliveryRegistrationForm 
      v-if="showForm"
      :purchaseOrderId="selectedOrderId"
      @back="handleBack"
      @success="handleSuccess"
    />
  </div>
</template>

<script setup>
import { ref, watch } from 'vue';
import api from '@/lib/api';
import DeliveryRegistrationForm from '@/components/supplier/deliveryList/DeliveryRegistrationForm.vue';
import { useToast } from "@/composables/useToast";

const toast = useToast();

const props = defineProps({
  supplierId: {
    type: Number,
    default: null
  }
});

const deliveryList = ref([]);
const loading = ref(false);
const showForm = ref(false);
const selectedOrderId = ref(null);

const today = new Date();
const sixMonthsAgo = new Date(today.getFullYear(), today.getMonth() - 5, 1);

const startYearMonth = ref(sixMonthsAgo.toISOString().substring(0, 7));
const endYearMonth = ref(today.toISOString().substring(0, 7));
const dateError = ref('');

const fetchDeliveryList = async () => {
  if (validateDateRange() === false) return;

  loading.value = true;
  try {
    const params = {
      startYearMonth: startYearMonth.value.replace('-', ''),
      endYearMonth: endYearMonth.value.replace('-', ''),
      supplierId: props.supplierId
    };
    
    // Nếu supplierId là null, loại bỏ khỏi tham số
    if (params.supplierId === null) {
      delete params.supplierId;
    }

    const response = await api.get('/api/hq/delivery-info/orders/requested', { params });
    deliveryList.value = response.data;
  } catch (error) {
    console.error('Lấy danh sách yêu cầu giao hàng thất bại:', error);
    toast.error('Không thể tải dữ liệu.');
    deliveryList.value = [];
  } finally {
    loading.value = false;
  }
};

const validateDateRange = () => {
  const start = new Date(startYearMonth.value);
  const end = new Date(endYearMonth.value);
  
  if (start > end) {
    dateError.value = 'Tháng bắt đầu phải trước tháng kết thúc.';
    return false;
  }
  
  const monthsDiff = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth());
  if (monthsDiff > 5) {
    dateError.value = 'Khoảng thời gian tìm kiếm tối đa là 6 tháng.';
    return false;
  }

  dateError.value = '';
  return true;
};

const handleRegister = (item) => {
  selectedOrderId.value = item.purchaseOrderId;
  showForm.value = true;
};

const handleBack = () => {
  showForm.value = false;
  selectedOrderId.value = null;
};

const handleSuccess = () => {
  showForm.value = false;
  selectedOrderId.value = null;
  fetchDeliveryList();
};

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
};

const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('vi-VN');
};

watch(() => props.supplierId, () => {
  fetchDeliveryList();
}, { immediate: true });
</script>


<style scoped>
.delivery-registration-container {
  padding: 24px;
}
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}
.title {
  font-size: 1.5rem;
  font-weight: 600;
}
.date-filter {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
}
.date-inputs {
  display: flex;
  align-items: center;
  gap: 8px;
}
.date-input-group {
  display: flex;
  align-items: center;
  gap: 4px;
}
.date-input-group label {
  font-size: 14px;
}
.date-input {
  padding: 8px;
  border: 1px solid #ced4da;
  border-radius: 4px;
}
.search-btn {
  padding: 8px 16px;
  background-color: #007bff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}
.search-btn:disabled {
  background-color: #6c757d;
}
.date-error {
  color: red;
  font-size: 12px;
}
.table-container {
  overflow-x: auto;
}
.delivery-table {
  width: 100%;
  border-collapse: collapse;
  text-align: center;
}
.delivery-table th, .delivery-table td {
  padding: 12px 16px;
  border-bottom: 1px solid #e9ecef;
}
.delivery-table th {
  background-color: #f8f9fa;
  font-weight: 500;
}
.loading-cell, .empty-cell {
  padding: 48px;
  text-align: center;
  color: #6c757d;
}
.register-btn {
  padding: 6px 12px;
  background-color: #28a745;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}
</style> 