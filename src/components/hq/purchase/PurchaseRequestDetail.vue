
<template>
  <div>
    <div class="action-buttons">
      <!-- <button class="btn print" @click="printRequest">
        <span class="icon">&#128424;</span> In yêu cầu mua hàng
      </button> -->
      <!-- <button class="btn edit" @click="editRequest">
        <span class="icon"></span> Sửa
      </button> -->
      <button class="btn delete" @click="deleteRequest">
        <span class="icon"></span> Xóa
      </button>
      <button class="btn close" @click="$emit('close')">
        <span class="icon">&#10005;</span> Đóng
      </button>
    </div>
    <!-- Modal xác nhận xóa -->
    <div v-if="showConfirmModal" class="modal-overlay">
      <div class="modal-box">
        <div class="modal-title">Bạn có chắc chắn muốn xóa yêu cầu mua hàng này không?</div>
        <div class="modal-actions">
          <button class="btn cancel" @click="cancelDelete">Hủy</button>
          <button class="btn delete" @click="confirmDelete">Xóa</button>
        </div>
      </div>
    </div>
    <div class="card order-card">
      <div class="order-title">
        <span class="order-icon">📝</span>
        Thông tin yêu cầu mua hàng
      </div>
      <div class="info-box-row">
        <div class="info-box blue">
          <span class="label">Mã yêu cầu mua hàng</span>
          <span class="value">{{ requestInfo.purchaseNumber || '-' }}</span>
        </div>
        <div class="info-box green">
          <span class="label">Tổng số tiền yêu cầu</span>
          <span class="value">{{ formatCurrency(totalAmount) }} VNĐ</span>
        </div>
      </div>
      <div class="info-grid-2col">
        <div class="label">Tiêu đề</div>
        <div class="value">{{ requestInfo.title || '-' }}</div>
        <div class="label">Lý do</div>
        <div class="value">{{ requestInfo.description || '-' }}</div>
        <div class="label">Ngày yêu cầu</div>
        <div class="value">{{ requestInfo.requestDate || '-' }}</div>
        <div class="label">Ngày giao hàng mong muốn</div>
        <div class="value">{{ requestInfo.deliveryDate || '-' }}</div>
        <div class="label">Người phụ trách</div>
        <div class="value">{{ requestInfo.manager || '-' }}</div>
        <div class="label">Email người phụ trách</div>
        <div class="value">{{ requestInfo.managerEmail || '-' }}</div>
      </div>
    </div>
    <div class="card product-card">
      <div class="card-title"><span class="icon">📦</span> Thông tin vật liệu</div>
      <table class="product-table">
        <thead>
          <tr>
            <th>STT</th>
            <th>Mã vật liệu</th>
            <th>Tên vật liệu</th>
            <th>Đơn giá mua</th>
            <th>Số lượng</th>
            <th>Đơn vị</th>
            <th>Nhóm vật liệu</th>
            <th>Loại vật liệu</th>
            <th>Thuộc tính vật liệu</th>
            <th>Tên nhà cung cấp</th>
            <th>Ghi chú</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="materials.length === 0">
            <td colspan="10" class="no-data">Không có vật liệu nào được đăng ký.</td>
          </tr>
          <tr v-for="(material, index) in materials" :key="material.productId || material.id || index">
            <td>{{ index + 1 }}</td>
            <td class="link">{{ material.productCode }}</td>
            <td>{{ material.productName }}</td>
            <td>{{ formatCurrency(material.purchasePrice) }}</td>
            <td>{{ material.quantity }}</td>
            <td>{{ material.purchaseUnit }}</td>
            <td><span class="badge blue">{{ material.productTypeName }}</span></td>
            <td><span class="badge purple">{{ material.productGroupName }}</span></td>
            <td><span class="badge green">{{ material.productAttributeName }}</span></td>
            <td>{{ material.supplierName || '-' }}</td>
            <td>{{ material.remarks }}</td>
          </tr>
        </tbody>
      </table>
      <div class="summary-box">
        <div>Tổng số lượng: <strong>{{ totalQuantity }} cái</strong></div>
        <div class="total-amount">{{ formatCurrency(totalAmount) }} VNĐ</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import api from '@/lib/api';
import { useToast } from '@/composables/useToast';

const props = defineProps({
  id: {
    type: [String, Number],
    required: true
  }
});

const emit = defineEmits(['close', 'data-loaded', 'refresh-list']);

const route = useRoute();
const router = useRouter();

const requestInfo = ref({
  requestDate: '',
  deliveryDate: '',
  manager: '',
  purchaseNumber: '',
  managerEmail: '',
  title: '',
  description: '',
  totalAmount: 0
});
const materials = ref([]);

const toast = useToast();

// Trạng thái modal xác nhận xóa
const showConfirmModal = ref(false);

function formatCurrency(value) {
  if (!value) return '0';
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',') + ' VNĐ';
}

// function printRequest() {
//   window.print();
// }

async function fetchDetail() {
  try {
    const id = props.id;
    const { data } = await api.get(`/api/hq/purchase/requests/${id}`);
    
    // Ánh xạ thông tin yêu cầu - điều chỉnh theo tên khóa API
    requestInfo.value = {
      requestDate: data.createdAt ? data.createdAt.split('T')[0].replace(/-/g, '/') : '',
      deliveryDate: data.requestedDeliveryDate ? data.requestedDeliveryDate.replace(/-/g, '/') : '',
      manager: data.userName || '',
      purchaseNumber: data.code || '',
      managerEmail: data.userEmail || '',
      title: data.title || '',
      description: data.description || '',
      totalAmount: data.totalAmount || 0
    };
    
    materials.value = (data.products || []).map(p => ({
      productId: p.productId || p.id,
      productCode: p.productCode || p.code || '',
      productName: p.productName || p.name || '',
      purchasePrice: p.purchasePrice || 0,
      quantity: p.quantity || 0,
      purchaseUnit: p.purchaseUnit || '',
      productTypeName: p.productTypeName || '',
      productGroupName: p.productGroupName || '',
      productAttributeName: p.productAttributeName || '',
      supplierName: p.supplierName || '',
      remarks: p.remarks || ''
    }));

    // Truyền dữ liệu lên component cha
    emit('data-loaded', {
      requestInfo: requestInfo.value,
      materials: materials.value,
      totalAmount: totalAmount.value,
      totalQuantity: totalQuantity.value
    });
    
  } catch (error) {
    console.error('Lỗi khi lấy chi tiết yêu cầu mua hàng:', error);
  }
}

// Tính tổng số tiền - ưu tiên sử dụng totalAmount từ API, nếu không thì tính toán
const totalAmount = computed(() => {
  if (requestInfo.value.totalAmount) {
    return requestInfo.value.totalAmount;
  }
  
  return materials.value.reduce((sum, m) => {
    const price = Number(m.purchasePrice) || 0;
    const quantity = Number(m.quantity) || 0;
    return sum + price * quantity;
  }, 0);
});

const totalQuantity = computed(() => {
  return materials.value.reduce((sum, m) => sum + (Number(m.quantity) || 0), 0);
});

// function editRequest() {
//   // TODO: Triển khai chức năng sửa
//   console.log('Chức năng sửa đang được triển khai');
// }

function deleteRequest() {
  showConfirmModal.value = true;
}

async function confirmDelete() {
  try {
    await api.delete(`/api/hq/purchase/requests/${props.id}`);
    toast.success('Yêu cầu mua hàng đã được xóa.');
    emit('refresh-list');
    emit('close');
  } catch (error) {
    console.error('Lỗi khi xóa yêu cầu mua hàng:', error);
    toast.error('Xóa yêu cầu mua hàng thất bại.');
  } finally {
    showConfirmModal.value = false;
  }
}

function cancelDelete() {
  showConfirmModal.value = false;
}

onMounted(fetchDetail);
watch(() => props.id, fetchDetail);
</script>


<style scoped>
.action-buttons {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
  justify-content: flex-end;
}

.btn {
  padding: 8px 16px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 5px;
  background: transparent;
}

.btn.print {
  border-color: #e0e0e0;
  color: #1976d2;
}

.btn.edit {
  border-color: #c8e6c9;
  color: #388e3c;
}

.btn.delete {
  border-color: #ffd6d6;
  color: #d32f2f;
}

.btn.close {
  border-color: #e0e0e0;
  color: #1976d2;
}

.btn:hover {
  opacity: 0.8;
}

.card {
  background: white;
  border: 1px solid #dee2e6;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 20px;
}

.order-title, .card-title {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.info-box-row {
  display: flex;
  gap: 15px;
  margin-bottom: 20px;
}

.info-box {
  flex: 1;
  padding: 15px;
  border-radius: 6px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.info-box.blue {
  background: #e3f2fd;
  border: 1px solid #bbdefb;
}

.info-box.green {
  background: #e8f5e8;
  border: 1px solid #c8e6c9;
}

.info-box .label {
  font-size: 12px;
  color: #666;
  font-weight: 500;
}

.info-box .value {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.info-grid-2col {
  display: grid;
  grid-template-columns: 150px 1fr 150px 1fr;
  row-gap: 12px;
  column-gap: 16px;
  align-items: center;
  margin-bottom: 10px;
}

.info-grid-2col .label {
  font-weight: 500;
  color: #666;
}

.info-grid-2col .value {
  color: #333;
}

.product-table {
  width: 100%;
  border-collapse: collapse;
  margin-bottom: 15px;
}

.product-table th,
.product-table td {
  padding: 12px;
  text-align: left;
  border-bottom: 1px solid #dee2e6;
}

.product-table th {
  background: #f8f9fa;
  font-weight: 600;
  color: #495057;
}

.product-table .link {
  color: #007bff;
  cursor: pointer;
}

.product-table .link:hover {
  text-decoration: underline;
}

.badge {
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.badge.blue {
  background: #e3f2fd;
  color: #1976d2;
}

.badge.purple {
  background: #f3e5f5;
  color: #7b1fa2;
}

.badge.green {
  background: #e8f5e8;
  color: #388e3c;
}

.summary-box {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  background: #f8f9fa;
  border-radius: 6px;
  font-weight: 500;
}

.total-amount {
  font-size: 18px;
  font-weight: 600;
  color: #28a745;
}

.no-data {
  text-align: center;
  color: #6c757d;
  font-style: italic;
}

.modal-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.18);
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
}
.modal-box {
  background: #fff;
  border-radius: 12px;
  padding: 32px 28px 24px 28px;
  box-shadow: 0 2px 16px 0 rgba(0,0,0,0.08);
  min-width: 320px;
  max-width: 90vw;
  text-align: center;
}
.modal-title {
  font-size: 1.1rem;
  font-weight: 600;
  margin-bottom: 24px;
}
.modal-actions {
  display: flex;
  gap: 16px;
  justify-content: center;
}
.btn.cancel {
  background: #f5f6fa;
  color: #888;
  border: 1px solid #e0e0e0;
}
.btn.delete {
  background: #ffd6d6;
  color: #d32f2f;
  border: 1px solid #ffd6d6;
}
</style>