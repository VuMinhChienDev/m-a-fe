<template>
  <div class="return-register">
    <!-- Khu vực header -->
    <div class="header-section">
      <div class="header-left">
        <h2 class="section-title">📦 Đăng ký trả hàng</h2>
      </div>
      <div class="header-right">
        <button class="list-btn" @click="$emit('back-to-list')">Quay lại danh sách</button>
      </div>
    </div>

    <!-- Tiến trình từng bước -->
    <div class="step-container">
      <div class="step-indicator">
        <div :class="['step', { active: currentStep >= 1, completed: currentStep > 1 }]">
          <span class="step-number">1</span>
          <span class="step-label">Chọn đơn hàng</span>
        </div>
        <div class="step-line" :class="{ completed: currentStep > 1 }"></div>
        <div :class="['step', { active: currentStep >= 2, completed: currentStep > 2 }]">
          <span class="step-number">2</span>
          <span class="step-label">Chọn sản phẩm trả</span>
        </div>
        <div class="step-line" :class="{ completed: currentStep > 2 }"></div>
        <div :class="['step', { active: currentStep >= 3, completed: currentStep > 3 }]">
          <span class="step-number">3</span>
          <span class="step-label">Nhập số lượng và lý do</span>
        </div>
        <div class="step-line" :class="{ completed: currentStep > 3 }"></div>
        <div :class="['step', { active: currentStep >= 4 }]">
          <span class="step-number">4</span>
          <span class="step-label">Đăng ký trả hàng</span>
        </div>
      </div>
    </div>

    <!-- Bước 1: Chọn đơn hàng -->
    <div v-if="currentStep === 1" class="step-content">
      <h3 class="content-title">Danh sách đơn hàng đã giao</h3>
      <div class="order-list">
        <div v-if="deliveredOrders.length === 0" class="empty-message">
          Không có đơn hàng đã giao nào.
        </div>
        <div v-for="order in deliveredOrders" :key="order.id" class="order-item" @click="selectOrder(order)">
          <div class="order-info">
            <div class="order-code">{{ order.code }}</div>
            <div class="order-date">Ngày giao: {{ order.deliveredAt }}</div>
          </div>
          <div class="order-status">Đã giao hàng</div>
        </div>
      </div>
    </div>

    <!-- Bước 2: Chọn sản phẩm trả hàng -->
    <div v-if="currentStep === 2" class="step-content">
      <h3 class="content-title">Chọn sản phẩm cần trả lại (Mã đơn hàng: {{ selectedOrder?.code }})</h3>
      <div class="product-table">
        <div class="product-table-header">
          <div class="col col-select">Chọn</div>
          <div class="col col-code">Mã sản phẩm</div>
          <div class="col col-name">Tên sản phẩm</div>
          <div class="col col-price">Đơn giá</div>
          <div class="col col-ordered">Số lượng đặt</div>
          <div class="col col-unit">Đơn vị</div>
          <div class="col col-spec">Quy cách</div>
          <div class="col col-type">Phân loại</div>
          <div class="col col-group">Nhóm</div>
          <div class="col col-attr">Thuộc tính</div>
        </div>
        <div class="product-table-body">
          <div v-for="product in orderProducts" :key="product.id" class="product-row">
            <div class="col col-select">
              <input 
                type="checkbox" 
                :checked="isProductSelected(product.productId)"
                @change="toggleProductSelection(product)"
              />
            </div>
            <div class="col col-code">{{ product.productCode }}</div>
            <div class="col col-name">{{ product.productName }}</div>
            <div class="col col-price">{{ formatPrice(product.salePrice) }} đ</div>
            <div class="col col-ordered">{{ product.quantity }}</div>
            <div class="col col-unit">{{ product.unit }}</div>
            <div class="col col-spec">{{ product.spec || '-' }}</div>
            <div class="col col-type">
              <span :class="['badge', getTypeBadgeClass(product.productTypeName)]">{{ product.productTypeName || '-' }}</span>
            </div>
            <div class="col col-group">
              <span :class="['badge', getGroupBadgeClass(product.productGroupName)]">{{ product.productGroupName || '-' }}</span>
            </div>
            <div class="col col-attr">
              <span :class="['badge', getAttrBadgeClass(product.productAttributeName)]">{{ product.productAttributeName || '-' }}</span>
            </div>
          </div>
        </div>
      </div>
      <div class="step-actions">
        <button class="btn-secondary" @click="currentStep = 1">Trước</button>
        <button class="btn-primary" @click="currentStep = 3" :disabled="returnItems.length === 0">Tiếp theo</button>
      </div>
    </div>

    <!-- Bước 3: Nhập số lượng và lý do trả hàng -->
    <div v-if="currentStep === 3" class="step-content">
      <h3 class="content-title">Nhập số lượng và lý do trả hàng</h3>
      <div class="quantity-reason-table">
        <div class="quantity-reason-header">
          <div class="col col-code">Mã sản phẩm</div>
          <div class="col col-name">Tên sản phẩm</div>
          <div class="col col-price">Đơn giá</div>
          <div class="col col-ordered">Số lượng đặt</div>
          <div class="col col-unit">Đơn vị</div>
          <div class="col col-spec">Quy cách</div>
          <div class="col col-type">Phân loại</div>
          <div class="col col-group">Nhóm</div>
          <div class="col col-attr">Thuộc tính</div>
          <div class="col col-return">Số lượng trả</div>
          <div class="col col-reason">Lý do trả hàng</div>
        </div>
        <div class="quantity-reason-body">
          <div v-for="item in returnItems" :key="item.productId" class="quantity-reason-row">
            <div class="col col-code">{{ getProductCode(item.productId) }}</div>
            <div class="col col-name">{{ getProductName(item.productId) }}</div>
            <div class="col col-price">{{ formatPrice(getProductPrice(item.productId)) }} đ</div>
            <div class="col col-ordered">{{ getProductQuantity(item.productId) }}</div>
            <div class="col col-unit">{{ getProductUnit(item.productId) }}</div>
            <div class="col col-spec">{{ getProductSpec(item.productId) }}</div>
            <div class="col col-type">
              <span :class="['badge', getTypeBadgeClass(getProductTypeName(item.productId))]">{{ getProductTypeName(item.productId) }}</span>
            </div>
            <div class="col col-group">
              <span :class="['badge', getGroupBadgeClass(getProductGroupName(item.productId))]">{{ getProductGroupName(item.productId) }}</span>
            </div>
            <div class="col col-attr">
              <span :class="['badge', getAttrBadgeClass(getProductAttributeName(item.productId))]">{{ getProductAttributeName(item.productId) }}</span>
            </div>
            <div class="col col-return">
              <input 
                type="number" 
                :max="getProductQuantity(item.productId)"
                min="1"
                v-model.number="item.quantity"
                class="quantity-input"
              />
            </div>
            <div class="col col-reason">
              <select 
                v-model="item.returnType"
                class="return-type-select"
              >
                <option value="WRONG_DELIVERY">Giao sai hàng</option>
                <option value="OVER_QUANTITY">Số lượng thừa</option>
                <option value="DAMAGED">Hư hỏng</option>
                <option value="BAD_QUALITY">Kém chất lượng</option>
                <option value="EXPIRING_SOON">Sắp hết hạn</option>
                <option value="ETC">Khác</option>
              </select>
            </div>
          </div>
        </div>
      </div>
      <div class="step-actions">
        <button class="btn-secondary" @click="currentStep = 2">Trước</button>
        <button class="btn-primary" @click="currentStep = 4">Tiếp theo</button>
      </div>
    </div>

    <!-- Bước 4: Đăng ký trả hàng -->
    <div v-if="currentStep === 4" class="step-content">
      <div class="return-summary product-card">
        <div class="card-title">
          <span class="icon">📦</span>
          Thông tin sản phẩm trả
        </div>
        <table class="product-table">
          <thead>
            <tr>
              <th>No.</th>
              <th>Mã sản phẩm</th>
              <th>Tên sản phẩm</th>
              <th>Đơn giá</th>
              <th>Số lượng</th>
              <th>Đơn vị</th>
              <th>Quy cách</th>
              <th>Phân loại</th>
              <th>Nhóm</th>
              <th>Thuộc tính</th>
              <th>Loại trả</th>
              <th>Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, idx) in returnItems" :key="item.productId">
              <td>{{ idx + 1 }}</td>
              <td class="link">{{ getProductCode(item.productId) }}</td>
              <td>{{ getProductName(item.productId) }}</td>
              <td>{{ formatPrice(getProductPrice(item.productId)) }}</td>
              <td>{{ item.quantity }}</td>
              <td>{{ getProductUnit(item.productId) }}</td>
              <td>{{ getProductSpec(item.productId) }}</td>
              <td><span :class="['badge', getTypeBadgeClass(getProductTypeName(item.productId))]">{{ getProductTypeName(item.productId) }}</span></td>
              <td><span :class="['badge', getGroupBadgeClass(getProductGroupName(item.productId))]">{{ getProductGroupName(item.productId) }}</span></td>
              <td><span :class="['badge', getAttrBadgeClass(getProductAttributeName(item.productId))]">{{ getProductAttributeName(item.productId) }}</span></td>
              <td>{{ getReturnTypeText(item.returnType) }}</td>
              <td>-</td>
            </tr>
          </tbody>
        </table>
        <div class="summary-box">
          <div>Tổng số lượng: <strong>{{ returnItems.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0) }} sản phẩm</strong></div>
          <div class="total-amount">{{ formatPrice(returnItems.reduce((sum, item) => sum + (Number(getProductPrice(item.productId)) * Number(item.quantity) || 0), 0)) }}đ</div>
        </div>
      </div>

      <!-- Nhập lý do trả hàng -->
      <div class="form-group">
        <label for="description">Lý do trả hàng</label>
        <textarea 
          id="description"
          v-model="returnDescription"
          placeholder="Vui lòng nhập chi tiết lý do trả hàng"
          class="description-input"
          rows="4"
        ></textarea>
      </div>

      <!-- Tải file lên -->
      <div class="form-group">
        <label>Tệp đính kèm</label>
        <div class="file-upload-area">
          <input 
            type="file" 
            ref="fileInput"
            @change="handleFileSelect"
            multiple
            accept="image/*"
            class="file-input"
          />
          <button class="file-upload-btn" @click="$refs.fileInput.click()">
            📎 Chọn file
          </button>
          <span class="file-info">Chỉ tải lên được file hình ảnh</span>
        </div>
        
        <!-- Danh sách file đã chọn -->
        <div v-if="selectedFiles.length > 0" class="selected-files-preview">
          <div v-for="(file, index) in selectedFiles" :key="index" class="file-preview-item">
            <span class="file-icon">📄</span>
            <div class="file-info-box">
              <span class="file-name">{{ file.name }}</span>
              <span class="file-size">{{ (file.size / 1024).toFixed(2) }} KB</span>
            </div>
            <button class="file-remove-btn" @click="removeFile(index)">❌</button>
          </div>
        </div>
      </div>

      <div class="step-actions">
        <button class="btn-secondary" @click="currentStep = 3">Trước</button>
        <button class="btn-primary" @click="submitReturn" :disabled="isSubmitting">
          {{ isSubmitting ? 'Đang đăng ký...' : 'Đăng ký trả hàng' }}
        </button>
      </div>
    </div>

    <!-- Lớp phủ đang tải -->
    <div v-if="isLoading" class="loading-overlay">
      <div class="loading-spinner"></div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import api from '@/lib/api';
import { useAuthStore } from '@/stores/auth';
import { useToast } from '@/composables/useToast';

const auth = useAuthStore();
const toast = useToast();

const emit = defineEmits(['back-to-list']);

// Quản lý trạng thái
const currentStep = ref(1);
const isLoading = ref(false);
const isSubmitting = ref(false);

// Bước 1: Danh sách đơn hàng
const deliveredOrders = ref([]);
const selectedOrder = ref(null);

// Bước 2: Danh sách sản phẩm
const orderProducts = ref([]);
const returnItems = ref([]);

// Bước 4: Thông tin trả hàng
const returnDescription = ref('');
const selectedFiles = ref([]);
const uploadedFiles = ref([]);

// Bước 1: Truy vấn danh sách đơn hàng đã giao
const fetchDeliveredOrders = async () => {
  isLoading.value = true;
  try {
    const response = await api.get(`/api/franchise/return/${auth.franchiseId}/regist/orders`);
    deliveredOrders.value = response.data;
  } catch (error) {
    console.error('Không thể truy vấn danh sách đơn hàng:', error);
  } finally {
    isLoading.value = false;
  }
};

// Chọn đơn hàng
const selectOrder = async (order) => {
  selectedOrder.value = order;
  await fetchOrderProducts(order.id);
  currentStep.value = 2;
};

// Bước 2: Truy vấn danh sách sản phẩm của đơn hàng đã chọn
const fetchOrderProducts = async (orderId) => {
  isLoading.value = true;
  try {
    const response = await api.get(`/api/franchise/return/${auth.franchiseId}/regist/orders/${orderId}`);
    orderProducts.value = response.data;
  } catch (error) {
    console.error('Không thể truy vấn sản phẩm đơn hàng:', error);
  } finally {
    isLoading.value = false;
  }
};

// Chọn/hủy chọn sản phẩm
const toggleProductSelection = (product) => {
  if (!product.productId) return;
  const existingIndex = returnItems.value.findIndex(item => item.productId === product.productId);

  if (existingIndex >= 0) {
    returnItems.value.splice(existingIndex, 1);
  } else {
    returnItems.value.push({
      productId: product.productId,
      orderId: product.orderId,
      quantity: 1,
      returnType: 'DAMAGED'
    });
  }
};

// Kiểm tra sản phẩm đã được chọn
const isProductSelected = (productId) => {
  return returnItems.value.some(item => item.productId === productId);
};

// Lấy tên sản phẩm
const getProductName = (productId) => {
  const product = orderProducts.value.find(p => p.productId === productId);
  return product ? product.productName : '';
};

// Lấy số lượng sản phẩm
const getProductQuantity = (productId) => {
  const product = orderProducts.value.find(p => p.productId === productId);
  return product ? product.quantity : 0;
};

// Lấy đơn vị sản phẩm
const getProductUnit = (productId) => {
  const product = orderProducts.value.find(p => p.productId === productId);
  return product ? product.unit : '';
};

// Lấy quy cách sản phẩm
const getProductSpec = (productId) => {
  const product = orderProducts.value.find(p => p.productId === productId);
  return product ? product.spec : '';
};

// Lấy phân loại sản phẩm
const getProductTypeName = (productId) => {
  const product = orderProducts.value.find(p => p.productId === productId);
  return product ? product.productTypeName : '';
};

// Lấy nhóm sản phẩm
const getProductGroupName = (productId) => {
  const product = orderProducts.value.find(p => p.productId === productId);
  return product ? product.productGroupName : '';
};

// Lấy thuộc tính sản phẩm
const getProductAttributeName = (productId) => {
  const product = orderProducts.value.find(p => p.productId === productId);
  return product ? product.productAttributeName : '';
};

// Chuyển đổi lý do trả hàng
const getReturnTypeText = (type) => {
  const typeMap = {
    'WRONG_DELIVERY': 'Giao sai hàng',
    'OVER_QUANTITY': 'Số lượng thừa',
    'DAMAGED': 'Hư hỏng',
    'BAD_QUALITY': 'Kém chất lượng',
    'EXPIRING_SOON': 'Sắp hết hạn',
    'ETC': 'Khác'
  };
  return typeMap[type] || type;
};

// Xử lý chọn file
const handleFileSelect = (event) => {
  const files = Array.from(event.target.files);
  selectedFiles.value = [...selectedFiles.value, ...files];
};

// Xóa file
const removeFile = (index) => {
  selectedFiles.value.splice(index, 1);
};

// Tải file lên
const uploadFiles = async () => {
  if (selectedFiles.value.length === 0) return [];

  const uploadedFileList = [];

  try {
    for (const file of selectedFiles.value) {
      const formData = new FormData();
      formData.append('files', file);

      const response = await api.post('/api/upload?type=return', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      const fileInfo = response.data;
      uploadedFileList.push({
        url: fileInfo[0],
        name: fileInfo[2],
        fileName: fileInfo[1]
      });
    }

    return uploadedFileList;
  } catch (error) {
    console.error('Tải file lên thất bại:', error);
    throw error;
  }
};

// Xóa file đã tải lên
const deleteUploadedFiles = async (files) => {
  for (const file of files) {
    try {
      await api.delete(`/api/upload?fileName=${file.fileName}&type=return`);
    } catch (error) {
      console.error('Xóa file thất bại:', error);
    }
  }
};

// Đăng ký trả hàng
const submitReturn = async () => {
  if (!returnDescription.value.trim()) {
    toast.warning('Vui lòng nhập lý do trả hàng.');
    return;
  }

  isSubmitting.value = true;
  let uploadedFileList = [];

  try {
    if (selectedFiles.value.length > 0) {
      uploadedFileList = await uploadFiles();
    }

    const cleanedFileList = uploadedFileList.map(({ fileName, ...rest }) => rest);

    const returnData = {
      description: returnDescription.value,
      details: returnItems.value,
      files: cleanedFileList
    };

    await api.post(`/api/franchise/${auth.franchiseId}/return/regist`, returnData);
    
    toast.success('Đăng ký trả hàng thành công.');
    emit('back-to-list');

  } catch (error) {
    console.error('Đăng ký trả hàng thất bại:', error);
    
    if (uploadedFileList.length > 0) {
      await deleteUploadedFiles(uploadedFileList);
    }
    
    toast.error('Đăng ký trả hàng thất bại. Vui lòng thử lại.');
  } finally {
    isSubmitting.value = false;
  }
};

// Định dạng giá
const formatPrice = (price) => {
  return new Intl.NumberFormat('vi-VN').format(price);
};

function getTypeBadgeClass(type) {
  switch(type) {
    case 'Nguyên liệu': return 'badge-blue';
    case 'Vật dụng': return 'badge-sky';
    case 'Sản phẩm': return 'badge-gray';
    default: return 'badge-gray';
  }
}

function getGroupBadgeClass(group) {
  switch(group) {
    case 'Đông lạnh': return 'badge-purple';
    case 'Nhiệt độ phòng': return 'badge-yellow';
    case 'Khác': return 'badge-gray';
    default: return 'badge-gray';
  }
}

function getAttrBadgeClass(attr) {
  switch(attr) {
    case 'Thực phẩm tươi': return 'badge-green';
    case 'Thực phẩm không tươi': return 'badge-lightgreen';
    case 'Phi thực phẩm': return 'badge-gray';
    default: return 'badge-gray';
  }
}

// Lấy mã sản phẩm
const getProductCode = (productId) => {
  const product = orderProducts.value.find(p => p.productId === productId);
  return product ? product.productCode : '';
};

// Lấy giá sản phẩm
const getProductPrice = (productId) => {
  const product = orderProducts.value.find(p => p.productId === productId);
  return product ? product.salePrice : '';
};

onMounted(() => {
  fetchDeliveredOrders();
});
</script>
<style scoped>
.return-register {
  padding: 24px;
  background: #fff;
  border-radius: 8px;
  position: relative;
}

.header-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 2px solid #f8f9fa;
}

.section-title {
  margin: 0;
  color: #212529;
  font-size: 18px;
  font-weight: 600;
}

.list-btn {
  background: #f8f9fa;
  color: #212529;
  border: 1px solid #dee2e6;
  padding: 6px 13px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 13px;
  font-weight: 500;
  transition: background-color 0.2s;
}

.list-btn:hover {
  background: #e9ecef;
}

.step-container {
  margin-bottom: 32px;
}

.step-indicator {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0;
}

.step {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.step-number {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #e9ecef;
  color: #6c757d;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 14px;
}

.step.active .step-number {
  background: #4066fa;
  color: white;
}

.step.completed .step-number {
  background: #4066fa;
  color: white;
}

.step-label {
  font-size: 12px;
  color: #6c757d;
  font-weight: 500;
}

.step.active .step-label {
  color: #4066fa;
  font-weight: 600;
}

.step-line {
  width: 80px;
  height: 2px;
  background: #e9ecef;
  margin: 0 16px;
}

.step-line.completed {
  background: #2563eb;
}

.step-content {
  margin-bottom: 24px;
}

.content-title {
  font-size: 16px;
  font-weight: 600;
  color: #212529;
  margin-bottom: 16px;
}

.order-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.order-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  cursor: pointer;
  transition: border-color 0.2s, background-color 0.2s;
}

.order-item:hover {
  border-color: #4066fa;
  background: #f8f9ff;
}

.order-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.order-code {
  font-weight: 600;
  color: #212529;
}

.order-date {
  font-size: 14px;
  color: #6c757d;
}

.order-status {
  padding: 4px 12px;
  background: #e0f0ff;
  color: #2563eb;
  border-radius: 16px;
  font-size: 12px;
  font-weight: 500;
}

.product-table, .quantity-reason-table {
  border: 1px solid #eef0f4;
  border-radius: 8px;
  overflow: hidden;
  margin-bottom: 24px;
}

.product-table-header, .product-row, .quantity-reason-header, .quantity-reason-row {
  display: flex;
  align-items: center;
  padding: 0 16px;
}

.product-table-header, .quantity-reason-header {
  background: #f8f9fa;
  color: #495057;
  font-size: 13px;
  font-weight: 500;
  height: 48px;
  border-bottom: 1px solid #eef0f4;
}

.product-table-body .product-row, .quantity-reason-body .quantity-reason-row {
  border-bottom: 1px solid #eef0f4;
}

.product-table-body .product-row:last-child, .quantity-reason-body .quantity-reason-row:last-child {
  border-bottom: none;
}

.product-row, .quantity-reason-row {
  height: 64px;
  font-size: 14px;
  background: #fff;
}

.col {
  text-align: center;
  padding: 0 8px;
}

/* 2단계 상품 선택 테이블 컬럼 */
.product-table .col-select { flex-basis: 8%; min-width: 60px; max-width: 80px; }
.product-table .col-code { flex-basis: 18%; min-width: 100px; }
.product-table .col-name { flex-basis: 20%; min-width: 100px; }
.product-table .col-price { flex-basis: 10%; min-width: 60px; text-align: center; }
.product-table .col-ordered { flex-basis: 14%; min-width: 80px; }
.product-table .col-unit { flex-basis: 14%; min-width: 60px; }
.product-table .col-spec { flex-basis: 10%; min-width: 70px; }
.product-table .col-type { flex-basis: 10%; min-width: 70px; }
.product-table .col-group { flex-basis: 10%; min-width: 70px; }
.product-table .col-attr { flex-basis: 10%; min-width: 70px; }


.quantity-reason-table .col-code { flex-basis: 10%; min-width: 80px; }
.quantity-reason-table .col-price { flex-basis: 10%; min-width: 60px; text-align: center; }
.quantity-reason-table .col-name { flex-basis: 13%; min-width: 80px; text-align: center; font-weight: 500; }
.quantity-reason-table .col-ordered { flex-basis: 10%; }
.quantity-reason-table .col-unit { flex-basis: 8%; }
.quantity-reason-table .col-spec { flex-basis: 8%; }
.quantity-reason-table .col-type { flex-basis: 10%; }
.quantity-reason-table .col-group { flex-basis: 10%; }
.quantity-reason-table .col-attr { flex-basis: 10%; }
.quantity-reason-table .col-return { flex-basis: 10%; min-width: 70px; display: flex; align-items: center; justify-content: center; }
.quantity-reason-table .col-reason { flex-basis: 16%; min-width: 90px; display: flex; align-items: center; justify-content: center; }

.quantity-input,
.return-type-select {
  width: 100%;
  min-width: 0;
  border: 1.5px solid #ececec;
  max-width: 100%;
  height: 32px;
  padding: 0 8px;
  font-size: 13px;
  box-sizing: border-box;
  text-align: center;
}

.return-summary {
  background: #f8f9fa;
  padding: 16px;
  border-radius: 8px;
  margin-bottom: 24px;
}

.return-summary h4 {
  margin: 0 0 12px 0;
  font-size: 14px;
  font-weight: 600;
  color: #212529;
}

.summary-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #e9ecef;
}

.summary-item:last-child {
  border-bottom: none;
}

.product-name {
  font-weight: 500;
}

.quantity {
  color: #4066fa;
  font-weight: 600;
}

.return-type {
  font-size: 12px;
  padding: 2px 8px;
  background: #fff3cd;
  color: #856404;
  border-radius: 12px;
}

.form-group {
  margin-bottom: 24px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  color: #212529;
  font-size: 15px;
  font-weight: 700;
}

.description-input {
  width: 100%;
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 14px;
  resize: vertical;
}

.description-input:focus {
  outline: none;
  border-color: #4066fa;
  box-shadow: 0 0 0 2px rgba(64, 102, 250, 0.1);
}

.file-upload-area {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.file-input {
  display: none;
}

.file-upload-btn {
  background: #f8f9fa;
  color: #212529;
  border: 1px solid #dee2e6;
  padding: 8px 16px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.2s;
}

.file-upload-btn:hover {
  background: #e9ecef;
}

.file-info {
  font-size: 12px;
  color: #6c757d;
}

.selected-files-preview {
  background: #f8f9fa;
  border-radius: 8px;
  padding: 8px 16px;
  margin-bottom: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.file-preview-item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 6px 0;
}

.file-icon {
  font-size: 24px;
  color: #bdbdbd;
  flex-shrink: 0;
}

.file-info-box {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  flex: 1;
}

.file-name {
  font-weight: 700;
  color: #222;
  font-size: 13px;
}

.file-size {
  color: #6b7280;
  font-size: 13px;
  margin-top: 2px;
}

.file-remove-btn {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 18px;
  color: #bbb;
  margin-left: 8px;
  padding: 2px;
  transition: color 0.2s;
}

.file-remove-btn:hover {
  color: #ff2222;
}

.step-actions {
  display: flex;
  justify-content: center;
  gap: 12px;
  margin-top: 24px;
}

.btn-secondary, .btn-primary {
  padding: 6px 14px;
  font-size: 12px;
  height: 32px;
  border-radius: 6px;
  font-weight: 600;
}

.btn-secondary {
  background: #f8f9fa;
  color: #212529;
  border: 1px solid #dee2e6;
  cursor: pointer;
  transition: background-color 0.2s;
}

.btn-secondary:hover {
  background: #e9ecef;
}

.btn-primary {
  background: #4066fa;
  color: white;
  border: none;
  cursor: pointer;
  transition: background-color 0.2s;
}

.btn-primary:hover:not(:disabled) {
  background: #3553cc;
}

.btn-primary:disabled {
  background: #6c757d;
  cursor: not-allowed;
}

.empty-message {
  text-align: center;
  color: #6c757d;
  font-style: italic;
  padding: 40px;
}

.loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid #f3f3f3;
  border-top: 3px solid #4066fa;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.badge {
  padding: 4px 10px;
  font-size: 12px;
  border-radius: 12px;
  font-weight: 700;
  white-space: nowrap !important;
}

.badge-blue {
  background: #e0f0ff;
  color: #2563eb;
}
.badge-sky {
  background: #e3f6fd;
  color: #00bcd4;
}
.badge-purple {
  background: #f3e8ff;
  color: #9333ea;
}
.badge-yellow {
  background: #fff9db;
  color: #eab308;
}
.badge-green {
  background: #e6f9ed;
  color: #16a34a;
}
.badge-lightgreen {
  background: #e6fbe6;
  color: #22c55e;
}
.badge-gray {
  background: #f3f4f6;
  color: #6b7280;
}

.product-card {
  border: 1px solid #e9ecef;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(30, 41, 59, 0.04);
  padding: 25px 24px;
  margin-top: 20px;
  background: #fff;
  width: 100%;
}
.card-title {
  font-size: 15px;
  font-weight: 700;
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 6px;
}
.product-table {
  width: 100%;
  border-collapse: collapse;
  margin-bottom: 16px;
  font-size: 13px;
}
.product-table th,
.product-table td {
  padding: 10px 6px;
  text-align: center;
  color: #333;
  white-space: nowrap;
  vertical-align: middle;
  height: 40px;
  line-height: 1.4;
}
.product-table th {
  background: #f9fafb;
  font-weight: 600;
  border-bottom: 1px solid #e0e0e0;
}
.product-table td {
  border-bottom: 1px solid #f1f1f1;
}
.link {
  color: #1d4ed8;
  font-weight: 500;
  cursor: pointer;
}

.summary-box {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background: #f8f9fa;
  border-radius: 8px;
  margin-top: 20px;
}

.summary-box div {
  font-size: 14px;
  font-weight: 500;
}

.total-amount {
  color: #4066fa;
  font-weight: 600;
}
</style>