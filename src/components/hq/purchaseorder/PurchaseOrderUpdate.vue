<template>
  <div class="purchase-detail-container">
    <!-- Header với các nút hành động -->
    <div class="action-buttons">
      <button class="btn btn-primary" @click="submitEdit">Hoàn tất chỉnh sửa</button>
      <button class="btn" @click="cancel">Hủy</button>
    </div>

    <!-- Phần thông tin đơn đặt hàng -->
    <div class="info-section">
      <div class="section-content">
        <h2 class="section-title">Thông tin đơn đặt hàng</h2>
        <div class="info-table">
          <div class="info-grid">
            <div class="info-label">Tiêu đề</div>
            <div class="info-value"><input type="text" v-model="orderInfo.title" class="form-input" /></div>
            <div class="info-label">Trạng thái đơn hàng</div>
            <div class="info-value">{{ orderInfo.status }}</div>
            <div class="info-label">Ngày giao hàng mong muốn</div>
            <div class="info-value"><input type="date" v-model="orderInfo.deliveryDate" class="form-input" /></div>
            <div class="info-label">Số đơn hàng</div>
            <div class="info-value">{{ orderInfo.orderNumber }}</div>
            <div class="info-label">Người phụ trách</div>
            <div class="info-value">{{ orderInfo.manager }}</div>
            <div class="info-label">Email người phụ trách</div>
            <div class="info-value">{{ orderInfo.managerEmail }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Phần thông tin nhà cung cấp -->
    <div class="info-section">
      <div class="section-content">
        <h2 class="section-title">Thông tin nhà cung cấp</h2>
        <div class="info-table">
          <div class="info-grid">
            <div class="info-label">Tên nhà cung cấp</div>
            <div class="info-value">{{ supplier.name }}</div>
            <div class="info-label">Tên đại diện</div>
            <div class="info-value">{{ supplier.ceoName }}</div>
            <div class="info-label">Mã số doanh nghiệp</div>
            <div class="info-value">{{ supplier.businessNumber }}</div>
            <div class="info-label">Mã bưu điện</div>
            <div class="info-value">{{ supplier.zipcode }}</div>
            <div class="info-label">Mã nhà cung cấp</div>
            <div class="info-value">{{ supplier.code }}</div>
            <div class="info-label">Số điện thoại</div>
            <div class="info-value">{{ supplier.companyPhone }}</div>
            <div class="info-label">Địa chỉ</div>
            <div class="info-value">{{ supplier.address }}</div>
            <div class="info-label">Ngày ký hợp đồng</div>
            <div class="info-value contract-date">{{ supplier.signedAt ? supplier.signedAt.split('T')[0] : '-' }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Phần thông tin vật tư -->
    <div class="info-section">
      <div class="section-content">
        <div class="section-header">
          <h2 class="section-title">Thông tin vật tư</h2>
          <div class="button-group">
            <button class="btn btn-danger" @click="deleteMaterials" :disabled="selectedMaterials.length === 0">
              <Trash2Icon class="icon" /> Xóa
            </button>
            <button class="btn btn-primary" @click="openPurchaseRequestModal">
              <PlusIcon class="icon" /> Thêm
            </button>
          </div>
        </div>

        <div class="table-container">
          <table class="materials-table">
            <thead>
              <tr>
                <th><input type="checkbox" @change="selectAll" :checked="allSelected" /></th>
                <th>STT</th>
                <th>Mã vật tư</th>
                <th>Tên vật tư</th>
                <th>Đơn giá mua</th>
                <th>Số lượng</th>
                <th>Đơn vị</th>
                <th>Loại vật tư</th>
                <th>Nhóm vật tư</th>
                <th>Thuộc tính vật tư</th>
                <th>Ghi chú</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="materials.length === 0">
                <td colspan="11" class="no-materials">Vui lòng thêm vật tư.</td>
              </tr>
              <tr v-for="(material, index) in materials" :key="material.productId">
                <td><input type="checkbox" v-model="selectedMaterials" :value="material.productId" /></td>
                <td class="text-center">{{ index + 1 }}</td>
                <td class="text-center">{{ material.code }}</td>
                <td class="text-center">{{ material.name }}</td>
                <td class="text-center">{{ formatCurrency(material.purchasePrice) }} VNĐ</td>
                <td class="text-center">
                  <input type="number" v-model.number="material.quantity" class="form-input quantity-input" min="1" />
                </td>
                <td class="text-center">{{ material.purchaseUnit }}</td>
                <td class="text-center">{{ material.productTypeName }}</td>
                <td class="text-center">{{ material.productGroupName }}</td>
                <td class="text-center">{{ material.productAttributeName }}</td>
                <td class="text-center">
                   <input type="text" v-model="material.remarks" class="form-input" />
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Tổng số tiền -->
        <div class="total-amount">
          <div class="total-text">Tổng số tiền: {{ formatCurrency(totalAmount) }} VNĐ</div>
        </div>
      </div>
    </div>

    <!-- Modals -->
    <DraftListModal
      :is-visible="isDraftListModalVisible"
      :supplier-id="supplier.id"
      @close="isDraftListModalVisible = false"
      @load-draft="handleLoadDraft"
    />
    <PurchaseRequestListModal
      :is-visible="isRequestListModalVisible"
      @close="isRequestListModalVisible = false"
      @request-selected="handleRequestSelected"
    />
    <PurchaseRequestProductModal
      :is-visible="isProductModalVisible"
      :supplier-id="supplier.id"
      :purchase-request="selectedRequest"
      @close="isProductModalVisible = false"
      @add-products="handleAddProducts"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { Trash2 as Trash2Icon, Plus as PlusIcon } from 'lucide-vue-next';
import api from '@/lib/api';
import PurchaseRequestListModal from './modal/PurchaseRequestListModal.vue';
import PurchaseRequestProductModal from './modal/PurchaseRequestProductModal.vue';
import { useToast } from '@/composables/useToast';
import { useRouter } from 'vue-router';
import DraftListModal from './modal/DraftListModal.vue';

const props = defineProps({
  supplier: {
    type: Object,
    required: true,
  },
  orderData: {
    type: Object,
    required: true,
  }
});

const emit = defineEmits(['cancel-update', 'update-complete']);
const authStore = useAuthStore();
const { success, error } = useToast();
const router = useRouter();

const isRequestListModalVisible = ref(false);
const isProductModalVisible = ref(false);
const selectedRequest = ref(null);
const isDraftListModalVisible = ref(false);
const currentDraftId = ref(null);

const orderInfo = ref({
  id: '',
  title: '',
  status: '',
  deliveryDate: '',
  orderNumber: '',
  manager: '', 
  managerEmail: '',
});

onMounted(() => {
  if (props.orderData) {
    // Mappings thông tin đơn hàng
    orderInfo.value = {
      id: props.orderData.id,
      title: props.orderData.title,
      status: props.orderData.statusLabel || props.orderData.status,
      deliveryDate: props.orderData.requestedDeliveryDate,
      orderNumber: props.orderData.code,
      manager: props.orderData.userName,
      managerEmail: props.orderData.userEmail,
    };
    // Mappings thông tin vật tư
    materials.value = (props.orderData.products || []).map(m => ({
      productId: m.productId || m.id,
      code: m.productCode,
      name: m.productName,
      purchasePrice: m.purchasePrice,
      quantity: m.quantity,
      purchaseUnit: m.purchaseUnit,
      productTypeName: m.productTypeName,
      productGroupName: m.productGroupName,
      productAttributeName: m.productAttributeName,
      standard: m.standard,
      remarks: m.remarks || '',
      purchaseRequestId: m.purchaseRequestId,
      supplierId: m.supplierId
    }));
  }
});

const materials = ref([]);
const selectedMaterials = ref([]);

const allSelected = computed(() => {
  return materials.value.length > 0 && selectedMaterials.value.length === materials.value.length;
});

function selectAll(event) {
  if (event.target.checked) {
    selectedMaterials.value = materials.value.map(m => m.productId);
  } else {
    selectedMaterials.value = [];
  }
}

function deleteMaterials() {
  materials.value = materials.value.filter(m => !selectedMaterials.value.includes(m.productId));
  selectedMaterials.value = [];
}

function openPurchaseRequestModal() {
  isRequestListModalVisible.value = true;
}

function handleRequestSelected(request) {
  selectedRequest.value = request;
  isRequestListModalVisible.value = false;
  isProductModalVisible.value = true;
}

function handleAddProducts(products) {
  // Ngăn chặn trùng lặp
  const existingIds = new Set(materials.value.map(m => m.productId));
  const newProducts = products
    .filter(p => !existingIds.has(p.productId || p.id))
    .map(p => ({
      productId: p.productId || p.id,
      code: p.productCode,      // Mã vật tư
      name: p.productName,      // Tên vật tư
      purchasePrice: p.purchasePrice,
      quantity: p.quantity || 1,
      purchaseUnit: p.purchaseUnit,
      productTypeName: p.productTypeName,
      productGroupName: p.productGroupName,
      productAttributeName: p.productAttributeName,
      standard: p.standard,
      remarks: p.remarks || '',
      purchaseRequestId: p.purchaseRequestId,
      supplierId: p.supplierId
    }));
  materials.value.push(...newProducts);
  isProductModalVisible.value = false;
}

function handleLoadDraft(draft) {
  orderInfo.value = { ...draft };
  materials.value = [...draft.products];
  isDraftListModalVisible.value = false;
}

const totalAmount = computed(() => {
  return materials.value.reduce((sum, m) => sum + (m.purchasePrice * m.quantity), 0);
});

function formatCurrency(value) {
  return value ? value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',') : '0';
}

function cancel() {
  emit('cancel-update');
}

async function submitEdit() {
  try {
    const payload = {
      title: orderInfo.value.title,
      requestedDeliveryDate: orderInfo.value.deliveryDate,
      products: materials.value.map(material => ({
        id: material.id, // ID sản phẩm đơn hàng hiện tại (null cho sản phẩm mới)
        productId: material.productId,
        quantity: material.quantity,
        remarks: material.remarks || '',
        purchaseRequestId: material.purchaseRequestId
      }))
    };
    
    console.log('Payload yêu cầu chỉnh sửa:', payload);
    
    // Gọi API PUT
    await api.put(`/api/hq/purchaseorder/${orderInfo.value.id}`, payload);
    success('Chỉnh sửa đã hoàn tất.');
    emit('update-complete');
  } catch (e) {
    console.error('Lỗi chỉnh sửa:', e);
    error('Chỉnh sửa thất bại.');
  }
}
</script>

<style scoped>
.purchase-detail-container {
  min-height: 100vh;
  background-color: #f8f9fa;
  padding: 24px;
  color: #333;
}
.action-buttons {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-bottom: 24px;
}
.btn {
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  border: 1px solid #dcdfe6;
  background-color: white;
  color: #606266;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 4px;
}
.btn-primary {
  background-color: #5468ff;
  color: white;
  border-color: #5468ff;
}
.btn:hover {
  opacity: 0.9;
}
.btn-danger {
  background-color: #ef4444;
  color: white;
  border-color: #ef4444;
}
.info-section {
  background: white;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  margin-bottom: 24px;
}
.section-content {
  padding: 24px;
}
.section-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin-bottom: 16px;
}
.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
.button-group {
  display: flex;
  gap: 8px;
}
.info-table {
  border: 1px solid #e0e7ef;
  border-radius: 8px;
  overflow: hidden;
}
.info-grid {
  display: grid;
  grid-template-columns: 150px 1fr 150px 1fr;
}
.info-label {
  background-color: #f8f9fa;
  padding: 12px 16px;
  border-right: 1px solid #e0e7ef;
  border-bottom: 1px solid #e0e7ef;
  font-weight: 500;
  color: #555;
  font-size: 14px;
  display: flex;
  align-items: center;
}
.info-value {
  padding: 12px 16px;
  border-right: 1px solid #e0e7ef;
  border-bottom: 1px solid #e0e7ef;
  color: #333;
  font-size: 14px;
  display: flex;
  align-items: center;
}
.info-grid > div:nth-child(4n) {
  border-right: none;
}
.info-grid > div:nth-last-child(-n + 4) {
  border-bottom: none;
}
.form-input {
  width: 100%;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  padding: 6px 10px;
  font-size: 14px;
  color: #333;
}
.contract-date {
  color: #5468ff;
}
.table-container {
  border: 1px solid #e0e7ef;
  border-radius: 8px;
  overflow: hidden;
  margin-bottom: 16px;
}
.materials-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
}
.materials-table th,
.materials-table td {
  padding: 12px 8px;
  text-align: center;
  border-bottom: 1px solid #f0f0f0;
  color: #333;
}
.materials-table th {
  background-color: #f8f9fa;
  color: #555;
  font-weight: 600;
  border-bottom: 1px solid #e0e7ef;
}
.materials-table tbody tr:hover {
  background-color: #f8f9fa;
}
.materials-table tbody tr:last-child td {
  border-bottom: none;
}
.no-materials {
  padding: 40px;
  text-align: center;
  color: #909399;
}
.text-center {
  text-align: center;
}
.total-amount {
  display: flex;
  justify-content: flex-end;
}
.total-text {
  font-size: 18px;
  font-weight: 600;
  color: #333;
}
.icon {
  width: 16px;
  height: 16px;
  margin-right: 4px;
}
.quantity-input {
  width: 80px;
  text-align: center;
}
</style> 