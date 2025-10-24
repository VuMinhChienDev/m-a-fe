<template>
  <div class="purchase-detail-container">
    <!-- Header với các nút hành động -->
    <div class="action-buttons">
      <button class="btn btn-primary" @click="isDraftListModalVisible = true">Tải danh sách lưu nháp</button>
      <button class="btn btn-primary" @click="saveDraft">Lưu nháp</button>
      <button class="btn btn-primary" @click="registerOrder">Đăng ký</button>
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
});

const emit = defineEmits(['cancel-register', 'registration-complete']);
const authStore = useAuthStore();
const { success, error, warning, info } = useToast();
const router = useRouter();

const isRequestListModalVisible = ref(false);
const isProductModalVisible = ref(false);
const selectedRequest = ref(null);
const isDraftListModalVisible = ref(false);
const currentDraftId = ref(null);

const orderInfo = ref({
  title: '',
  status: 'Chờ đặt hàng',
  deliveryDate: '',
  orderNumber: 'Tự động tạo',
  manager: '', 
  managerEmail: '',
});

onMounted(() => {
  orderInfo.value.manager = authStore.userName;
  orderInfo.value.managerEmail = authStore.userEmail;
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

const totalAmount = computed(() => {
  return materials.value.reduce(
    (sum, material) => sum + (material.purchasePrice * (material.quantity || 0)),
    0
  );
});

function handleAddProducts(selectedProducts) {
  selectedProducts.forEach(newProduct => {
    console.log('Thêm vật tư yêu cầu mua:', newProduct);
    console.log('ID vật tư yêu cầu mua:', newProduct.productId);
    const existing = materials.value.find(
      m => m.productId === newProduct.productId && m.purchaseRequestId === newProduct.purchaseRequestId
    );
    if (!existing) {
      materials.value.push({
        ...newProduct,
        productId: newProduct.productId,
        code: newProduct.productCode,
        name: newProduct.productName,
        quantity: newProduct.quantity || 1,
        remarks: newProduct.remarks || '',
      });
    } else {
      if (typeof info === 'function') {
        info(`${newProduct.productName} đã được thêm trước đó.`);
      } else {
        alert('Vật tư đã được thêm.');
      }
    }
  });
  isProductModalVisible.value = false;
}

function openPurchaseRequestModal() {
  isRequestListModalVisible.value = true;
}

function handleRequestSelected(request) {
  selectedRequest.value = request;
  isRequestListModalVisible.value = false;
  isProductModalVisible.value = true;
}

function handleLoadDraft(draft) {
  currentDraftId.value = draft.id;
  orderInfo.value.title = draft.title;
  orderInfo.value.deliveryDate = draft.requestedDeliveryDate;
  orderInfo.value.orderNumber = draft.code || 'Tự động tạo';
  orderInfo.value.status = draft.status || 'Lưu nháp';
  orderInfo.value.manager = draft.manager || authStore.userName;
  orderInfo.value.managerEmail = draft.managerEmail || authStore.userEmail;
  materials.value = (draft.products || []).map(m => ({
    productId: Number(m.productId || m.id),
    code: m.productCode,
    name: m.productName,
    purchasePrice: m.purchasePrice,
    quantity: Number(m.quantity),
    purchaseUnit: m.purchaseUnit,
    productTypeName: m.productTypeName,
    productGroupName: m.productGroupName,
    productAttributeName: m.productAttributeName,
    standard: m.standard,
    remarks: m.remarks || '',
    purchaseRequestId: Number(m.purchaseRequestId),
    supplierId: Number(m.supplierId || (draft.supplier && draft.supplier.id) || props.supplier.id)
  }));
}

async function registerOrder() {
  if (!orderInfo.value.title) {
    warning('Vui lòng nhập tiêu đề đơn hàng.');
    return;
  }
  if (!orderInfo.value.deliveryDate) {
    warning('Vui lòng chọn ngày giao hàng mong muốn.');
    return;
  }
  if (materials.value.length === 0) {
    warning('Vui lòng thêm ít nhất một vật tư.');
    return;
  }

  if (currentDraftId.value) {
    // Đăng ký chính thức từ bản nháp (PUT, cần body)
    const updatePayload = {
      title: orderInfo.value.title,
      requestedDeliveryDate: orderInfo.value.deliveryDate,
      products: materials.value.map(m => ({
        productId: Number(m.productId),
        quantity: Number(m.quantity),
        remarks: m.remarks,
        purchaseRequestId: Number(m.purchaseRequestId),
        supplierId: Number(m.supplierId)
      }))
    };
    console.log('Payload đăng ký chính thức từ bản nháp', JSON.stringify(updatePayload, null, 2));
    try {
      await api.put(`/api/hq/purchaseorder/${currentDraftId.value}/request`, updatePayload);
      success('Bản nháp đơn hàng đã được đăng ký chính thức.');
      setTimeout(() => {
        emit('cancel-register');
      });
    } catch (err) {
      console.error('Lỗi khi đăng ký đơn hàng:', err);
      error(`Đăng ký đơn hàng thất bại: ${err.response?.data?.message || err.message}`);
    }
    return;
  }

  const payload = {
    title: orderInfo.value.title,
    supplierId: Number(props.supplier.id),
    requestedDeliveryDate: orderInfo.value.deliveryDate,
    products: materials.value.map(m => ({
      productId: Number(m.productId),
      quantity: Number(m.quantity),
      remarks: m.remarks,
      purchaseRequestId: Number(m.purchaseRequestId),
      supplierId: Number(m.supplierId)
    })),
  };
  console.log('Payload đăng ký', JSON.stringify(payload, null, 2));

  try {
    await api.post('/api/hq/purchaseorder/request', payload);
    success('Đơn hàng đã được đăng ký thành công.');
    setTimeout(() => {
      emit('cancel-register');
    });
  } catch (err) {
    console.error('Lỗi khi đăng ký đơn hàng:', err);
    error(`Đăng ký đơn hàng thất bại: ${err.response?.data?.message || err.message}`);
  }
}

async function saveDraft() {
  if (!orderInfo.value.title) {
    warning('Vui lòng nhập tiêu đề đơn hàng.');
    return;
  }
  if (!orderInfo.value.deliveryDate) {
    warning('Vui lòng chọn ngày giao hàng mong muốn.');
    return;
  }
  if (materials.value.length === 0) {
    warning('Vui lòng thêm ít nhất một vật tư.');
    return;
  }

  const payload = {
    title: orderInfo.value.title,
    supplierId: Number(props.supplier.id),
    requestedDeliveryDate: orderInfo.value.deliveryDate,
    products: materials.value.map(m => ({
      productId: Number(m.productId),
      quantity: Number(m.quantity),
      remarks: m.remarks,
      purchaseRequestId: Number(m.purchaseRequestId),
      supplierId: Number(props.supplier.id)
    })),
  };
  try {
    await api.post('/api/hq/purchaseorder/draft', payload);
    success('Đã lưu nháp thành công.');
    setTimeout(() => {
      emit('cancel-register');
    });
  } catch (err) {
    console.error('Lỗi khi lưu nháp:', err);
    error(`Lưu nháp thất bại: ${err.response?.data?.message || err.message}`);
  }
}

function formatCurrency(value) {
  if (value === null || value === undefined) return '0';
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

function deleteMaterials() {
  if (selectedMaterials.value.length === 0) {
    info('Vui lòng chọn vật tư để xóa.');
    return;
  }
  materials.value = materials.value.filter(m => !selectedMaterials.value.includes(m.productId));
  selectedMaterials.value = [];
  success('Vật tư được chọn đã bị xóa.');
}

function cancel() {
  emit('cancel-register');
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
  color: #1976d2;
  border-color: #bbdefb;
}
.btn:hover {
  opacity: 0.9;
}
.btn-danger {
  color: #ef4444;
  border-color: #ffd5d5;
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