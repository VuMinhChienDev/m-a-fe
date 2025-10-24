<template>
  <div v-if="isVisible" class="modal-overlay" @click.self="closeModal">
    <div class="modal-content">
      <!-- Header -->
      <div class="modal-header" v-if="!isEditMode">
        <h2>{{ detailedTemplate ? '📂 Chi tiết mẫu' : (isRegisterMode ? '📂 Đăng ký mẫu đơn hàng' : '📂 Danh sách mẫu đơn hàng') }}</h2>
        <div>
          <button @click="closeModal" class="close-btn">&times;</button>
        </div>
      </div>
      <!-- Input tìm kiếm mẫu -->
      <div v-if="!detailedTemplate && !isRegisterMode" class="template-search-bar">
        <input v-model="templateSearch" @input="onTemplateSearch" class="template-search-input" placeholder="Tìm kiếm theo tên hoặc mô tả mẫu" />
        <button @click="openRegister" class="register-btn" type="button">+   Mẫu mới</button>
      </div>

      <!-- Body -->
      <div class="modal-body">
        <!-- Edit Mode -->
        <div v-if="isEditMode && editableTemplate">
          <h2 class="edit-title">📂 Chỉnh sửa mẫu</h2>
          <hr class="edit-divider" />
          <div class="form-group">
            <label for="editName">Tên mẫu</label>
            <input id="editName" type="text" v-model="editableTemplate.name" class="form-input" />
          </div>
          <div class="form-group">
            <label for="editDesc">Mô tả mẫu</label>
            <textarea id="editDesc" v-model="editableTemplate.description" class="form-input" rows="3"></textarea>
          </div>
          <div class="form-group">
            <label for="editProductSearch">Thêm nguyên liệu</label>
            <div class="search-container-modal">
              <button @click="openMaterialModal" class="search-btn-modal" type="button">Tìm nguyên liệu</button>
            </div>
          </div>
          <h4 class="product-list-title">Danh sách nguyên liệu ({{ editableTemplate.products.length }} mục)</h4>
          <ul class="product-list editable">
            <li v-for="(product, idx) in editableTemplate.products" :key="product.code" class="product-item">
              <div class="product-info-left">
                <div class="product-name-code">
                  <span class="product-name">{{ product.name }}</span>
                  <span class="product-code">({{ product.code }})</span>
                </div>
              </div>
              <div class="product-edit-actions">
                <input type="number" v-model.number="product.quantity" min="1" class="quantity-input-modal" />
                <span class="x-mark">x</span>
                <span class="product-unit">{{ product.unit || '' }}</span>
                <button @click="removeProductFromTemplate(product.code)" class="delete-btn-modal">Xóa</button>
              </div>
            </li>
          </ul>
          <div class="detail-actions">
            <button @click="cancelEdit" class="btn-secondary">Hủy</button>
            <button @click="updateTemplate" class="btn-primary">Lưu</button>
          </div>
        </div>
        <!-- Detail View -->
        <div v-else-if="detailedTemplate && !isEditMode">
          <!-- Thẻ thông tin ở trên cùng -->
          <div class="template-detail-card">
            <div class="template-detail-header">
              <div>
                <div class="template-detail-title">{{ detailedTemplate.name }}</div>
                <div class="template-detail-desc">{{ detailedTemplate.description }}</div>
                <div class="template-detail-meta">
                  <span class="badge">{{ detailedTemplate.products.length }} nguyên liệu</span>
                  <span class="badge badge-green">Tổng {{ formatPrice(getTemplateTotalAmount(detailedTemplate)) }} đ</span>
                </div>
              </div>
              <div class="template-detail-total">
                <span class="total-amount">{{ formatPrice(getTemplateTotalAmount(detailedTemplate)) }} đ</span>
                <span class="total-label">Tổng tiền</span>
              </div>
            </div>
          </div>
          <!-- Danh sách nguyên liệu -->
          <div class="material-list-section">
            <div class="material-list-title">Danh sách nguyên liệu</div>
            <div v-for="(product, idx) in detailedTemplate.products" :key="product.code" class="material-list-row">
              <div class="material-index">{{ idx + 1 }}</div>
              <div class="material-info">
                <span class="material-name">{{ product.name }}</span>
                <span class="material-code">{{ product.code }}</span>
                <div class="material-meta">
                  Thông số: {{ product.spec }} &nbsp; Nhà cung cấp: {{ product.supplierName }}
                </div>
              </div>
              <div class="material-amount">
                <div class="amount-value">{{ formatPrice(product.salePrice * product.quantity) }} đ</div>
                <div class="amount-meta">{{ product.quantity }} x {{ product.unit }} (Đơn giá: {{ formatPrice(product.salePrice) }} đ)</div>
              </div>
            </div>
          </div>
          <!-- Nút bên dưới -->
          <div class="detail-actions detail-actions-row">
            <button @click="detailedTemplate = null" class="btn-secondary">Quay lại danh sách</button>
            <button @click="startEdit" class="btn-secondary">Chỉnh sửa</button>
            <button @click="applyTemplate" class="btn-primary">Áp dụng mẫu này</button>
          </div>
        </div>

        <!-- List View -->
        <div v-else-if="!isRegisterMode">
          <div v-if="isLoading" class="loading-spinner"></div>
          <div v-else-if="templates.length === 0" class="empty-state">
            Không có mẫu nào khả dụng.
          </div>
          <ul v-else class="template-list">
            <li v-for="template in filteredTemplates" :key="template.id" @click="showTemplateDetails(template.id)" class="template-item">
              <div style="display: flex; flex-direction: column; flex: 1;">
                <div class="template-name">{{ template.name }}</div>
                <div class="template-description" style="margin-bottom:0;">{{ template.description }}</div>
              </div>
              <div class="template-meta" style="color:#4066fa; font-size:0.95em; margin-left:12px; min-width:120px; text-align:right;">
                {{ template.products ? template.products.length : 0 }} nguyên liệu /
                Tổng {{ formatPrice(getTemplateTotalAmount(template)) }} đ
              </div>
              <button @click.stop="confirmDelete(template.id, template.name)" class="delete-icon-btn" style="margin-left:16px;">
                <img src="@/assets/trash.png" alt="Xóa" style="width: 22px; height: 22px; vertical-align: middle;" />
              </button>
            </li>
          </ul>
        </div>

        <!-- Register Mode -->
        <div v-if="isRegisterMode">
          <div class="edit-form">
            <div class="form-group">
              <label for="registerName">Tên mẫu</label>
              <input id="registerName" type="text" v-model="registerForm.name" class="form-input" />
            </div>
            <div class="form-group">
              <label for="registerDesc">Mô tả mẫu</label>
              <textarea id="registerDesc" v-model="registerForm.description" class="form-input" rows="3"></textarea>
            </div>
            <div class="form-group">
              <label for="registerProductSearch">Thêm nguyên liệu</label>
              <div class="search-container-modal">
                <button @click="openMaterialModal" class="search-btn-modal" type="button">Tìm nguyên liệu</button>
              </div>
            </div>
          </div>
          <h4 class="product-list-title">Danh sách nguyên liệu ({{ registerForm.details.length }} mục)</h4>
          <ul class="product-list editable">
            <li v-for="(product, idx) in registerForm.details" :key="product.productId" class="product-item">
              <div class="product-info-left">
                <div class="product-name-code">
                  <span class="product-name">{{ product.name }}</span>
                  <span class="product-code">({{ product.code }})</span>
                </div>
              </div>
              <div class="product-edit-actions">
                <input type="number" v-model.number="product.quantity" min="1" class="quantity-input-modal" />
                <span class="x-mark">x</span>
                <span class="product-unit">{{ product.unit || '' }}</span>
                <button @click="removeProductFromRegister(idx)" class="delete-btn-modal">Xóa</button>
              </div>
            </li>
          </ul>
          <div class="detail-actions">
            <button @click="closeRegister" class="btn-secondary">Hủy</button>
            <button @click="registerTemplate" class="btn-primary">Đăng ký</button>
          </div>
        </div>
      </div>

      <!-- Delete Confirmation Modal -->
      <div v-if="showDeleteModal" class="custom-modal-overlay">
        <div class="custom-modal confirm-modal">
          <div class="modal-header-confirm">
            <span class="modal-icon"><img src="@/assets/trash.png" alt="Xóa" style="width: 22px; height: 22px; vertical-align: middle;" /></span>
            <span class="modal-title-confirm danger">Xóa mẫu</span>
            <button class="modal-close-btn" @click="showDeleteModal = false">&times;</button>
          </div>
          <div class="modal-message-box danger">
            <span>Bạn có muốn xóa mẫu đơn hàng này không?</span>
          </div>
          <div class="modal-actions-confirm">
            <button class="btn-cancel" @click="showDeleteModal = false">Hủy</button>
            <button class="btn-danger" @click="doDeleteTemplate">Xóa</button>
          </div>
        </div>
      </div>

      <!-- Thêm MaterialSelectModal -->
      <MaterialSelectModal
        v-if="isMaterialModalVisible"
        :products="allProducts"
        :visible="isMaterialModalVisible"
        @close="isMaterialModalVisible = false"
        @register="handleMaterialSelect"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue';
import api from "@/lib/api";
import { useToast } from '@/composables/useToast';
import MaterialSelectModal from './MaterialSelectModal.vue';

const props = defineProps({
  isVisible: Boolean,
});

const emit = defineEmits(['close', 'template']);

const templates = ref([]);
const isLoading = ref(false);
const toast = useToast();

const formatPrice = (price) => {
    if (price === undefined || price === null) return 0;
    return new Intl.NumberFormat('ko-KR').format(price);
};

const isManageMode = ref(false);
const detailedTemplate = ref(null);
const isDetailLoading = ref(false);

// Edit mode state
const isEditMode = ref(false);
const editableTemplate = ref(null);
const templateSearchQuery = ref('');
const templateSearchResults = ref([]);

const isRegisterMode = ref(false);
const registerForm = ref({
  name: '',
  description: '',
  seq: null,
  details: []
});
const registerSearchQuery = ref('');
const registerSearchResults = ref([]);

const showDeleteModal = ref(false);
const deleteTarget = ref({ id: null, name: '' });

const isMaterialModalVisible = ref(false);
const allProducts = ref([]);

const templateSearch = ref("");
const filteredTemplates = ref([]);

const fetchTemplates = async () => {
  isLoading.value = true;
  try {
    const response = await api.get('/api/franchise/orders/templates');
    const list = response.data;
    // Gọi song song chi tiết của từng mẫu
    const detailPromises = list.map(async (t) => {
      try {
        const detailRes = await api.get(`/api/franchise/orders/templates/${t.id}`);
        return { ...t, products: detailRes.data.products || [] };
      } catch {
        return { ...t, products: [] };
      }
    });
    templates.value = await Promise.all(detailPromises);
  } catch (error) {
    console.error('Failed to fetch order templates:', error);
    toast.error('Không thể tải các mẫu đơn hàng.');
  } finally {
    isLoading.value = false;
  }
};

watch(() => props.isVisible, (newVal) => {
  if (newVal) {
    fetchTemplates();
    isManageMode.value = false;
    detailedTemplate.value = null;
    isEditMode.value = false;
    editableTemplate.value = null;
    templateSearchQuery.value = '';
    templateSearchResults.value = [];
    isRegisterMode.value = false;
    registerForm.value = { name: '', description: '', seq: null, details: [] };
    registerSearchQuery.value = '';
    registerSearchResults.value = [];
  }
});

watch([templates, templateSearch], () => {
  if (!templateSearch.value.trim()) {
    filteredTemplates.value = templates.value;
  } else {
    const q = templateSearch.value.trim().toLowerCase();
    filteredTemplates.value = templates.value.filter(t =>
      (t.name && t.name.toLowerCase().includes(q)) ||
      (t.description && t.description.toLowerCase().includes(q))
    );
  }
}, { immediate: true });

const closeModal = () => {
  emit('close');
};

const applyTemplate = () => {
  if (detailedTemplate.value) {
    emit('select-template', detailedTemplate.value.id);
    closeModal();
  }
};

const toggleManageMode = () => {
  isManageMode.value = !isManageMode.value;
};

const confirmDelete = (templateId, templateName) => {
  deleteTarget.value = { id: templateId, name: templateName };
  showDeleteModal.value = true;
};

const showTemplateDetails = async (templateId) => {
  if (isManageMode.value) return;

  isDetailLoading.value = true;
  detailedTemplate.value = null;
  try {
    const response = await api.get(`/api/franchise/orders/templates/${templateId}`);
    const listData = templates.value.find(t => t.id === templateId);
    detailedTemplate.value = { ...listData, ...response.data };
  } catch (error) {
    console.error('Failed to fetch template details:', error);
    toast.error('Không thể tải thông tin chi tiết của mẫu.');
  } finally {
    isDetailLoading.value = false;
  }
};

// --- Edit Mode Functions ---

const startEdit = async () => {
  editableTemplate.value = JSON.parse(JSON.stringify(detailedTemplate.value));
  isEditMode.value = true;

  // Đặt productId cho nguyên liệu không có bằng cách tìm kiếm theo code
  for (const product of editableTemplate.value.products) {
    if (!product.productId) {
      try {
        const res = await api.get(`/api/franchise/products/name/${encodeURIComponent(product.name)}`);
        // Tìm sản phẩm có code khớp
        const found = res.data.find(p => p.code === product.code);
        if (found) {
          product.productId = found.id;
        }
      } catch (e) {
        // Bỏ qua
      }
    }
  }
};

const cancelEdit = () => {
  isEditMode.value = false;
  editableTemplate.value = null;
  templateSearchQuery.value = '';
  templateSearchResults.value = [];
};

const updateTemplate = async () => {
  if (!editableTemplate.value) return;

  isDetailLoading.value = true;
  try {
    const payload = {
      name: editableTemplate.value.name,
      description: editableTemplate.value.description,
      seq: editableTemplate.value.id,
      details: editableTemplate.value.products.map((p, index) => ({
        quantity: p.quantity,
        seq: index + 1,
        productId: p.productId || p.id,
      })),
    };

    await api.patch(`/api/franchise/orders/template/${editableTemplate.value.id}`, payload);
    toast.success('Mẫu đã được cập nhật thành công.');

    // Làm mới chế độ xem chi tiết và thoát chế độ chỉnh sửa
    detailedTemplate.value = JSON.parse(JSON.stringify(editableTemplate.value));
    isEditMode.value = false;
    
    // Làm mới danh sách mẫu trong nền
    fetchTemplates();

  } catch (error) {
    console.error('Failed to update template:', error);
    toast.error('Không thể cập nhật mẫu.');
  } finally {
    isDetailLoading.value = false;
  }
};

const searchProductsForTemplate = async () => {
  if (!templateSearchQuery.value.trim()) {
    templateSearchResults.value = [];
    return;
  }
  try {
    const response = await api.get(`/api/franchise/products/name/${encodeURIComponent(templateSearchQuery.value)}`);
    const existingProductIds = editableTemplate.value.products.map(p => p.id);
    templateSearchResults.value = response.data.filter(product => 
      product.isActive && !existingProductIds.includes(product.id)
    );
  } catch (error) {
    console.error('Failed to search products for template:', error);
    toast.error('Không thể tìm kiếm vật liệu.');
  }
};

const addProductToTemplate = (product) => {
  const isAlreadyAdded = editableTemplate.value.products.some(p => p.code === product.code);
  if (isAlreadyAdded) {
    toast.error('Vật liệu này đã được đăng ký.');
    return;
  }

  const newProduct = { ...product, quantity: 1 };
  editableTemplate.value.products.push(newProduct);
  templateSearchQuery.value = '';
  templateSearchResults.value = [];
};

const removeProductFromTemplate = (productCode) => {
  const index = editableTemplate.value.products.findIndex(p => p.code === productCode);
  if (index !== -1) {
    editableTemplate.value.products.splice(index, 1);
  }
};

const openRegister = () => {
  isRegisterMode.value = true;
  registerForm.value = { name: '', description: '', seq: null, details: [] };
  registerSearchQuery.value = '';
  registerSearchResults.value = [];
};

const closeRegister = () => {
  isRegisterMode.value = false;
};

const searchProductsForRegister = async () => {
  if (!registerSearchQuery.value.trim()) {
    registerSearchResults.value = [];
    return;
  }
  try {
    const response = await api.get(`/api/franchise/products/name/${encodeURIComponent(registerSearchQuery.value)}`);
    const existingProductIds = registerForm.value.details.map(p => p.productId);
    registerSearchResults.value = response.data.filter(product => 
      product.isActive && !existingProductIds.includes(product.id)
    );
  } catch (error) {
    toast.error('Không thể tìm kiếm vật liệu.');
  }
};

const addProductToRegister = (product) => {
  const isAlreadyAdded = registerForm.value.details.some(p => p.productId === product.id);
  if (isAlreadyAdded) {
    toast.error('Vật liệu này đã được đăng ký.');
    return;
  }
  registerForm.value.details.push({
    productId: product.id,
    name: product.name,
    code: product.code,
    quantity: 1,
    purchaseUnit: product.unit,
    unit: product.unit
  });
  registerSearchQuery.value = '';
  registerSearchResults.value = [];
};

const removeProductFromRegister = (idx) => {
  registerForm.value.details.splice(idx, 1);
};

const registerTemplate = async () => {
  if (!registerForm.value.name.trim()) {
    toast.error('Vui lòng nhập tên mẫu đặt hàng.');
    return;
  }
  if (registerForm.value.details.length === 0) {
    toast.error('Vui lòng thêm ít nhất một vật liệu.');
    return;
  }
  try {
    const payload = {
      name: registerForm.value.name,
      description: registerForm.value.description,
      seq: null,
      details: registerForm.value.details.map((p, idx) => ({
        productId: p.productId,
        quantity: p.quantity,
        seq: idx + 1
      }))
    };
    await api.post('/api/franchise/orders/template', payload);
    toast.success('Mẫu đặt hàng đã được đăng ký.');
    isRegisterMode.value = false;
    fetchTemplates();
  } catch (error) {
    toast.error('Đăng ký mẫu đặt hàng không thành công.');
  }
};

const doDeleteTemplate = async () => {
  try {
    await api.delete(`/api/franchise/orders/template/${deleteTarget.value.id}`);
    toast.success('Mẫu đặt hàng đã được xóa.');
    fetchTemplates();
    if (detailedTemplate.value && detailedTemplate.value.id === deleteTarget.value.id) {
      detailedTemplate.value = null;
    }
  } catch (error) {
    toast.error('Xóa mẫu đặt hàng không thành công.');
  } finally {
    showDeleteModal.value = false;
    deleteTarget.value = { id: null, name: '' };
  }
};

// Thêm hàm tính tổng số tiền của mẫu đặt hàng
const getTemplateTotalAmount = (template) => {
  if (!template.products) return 0;
  return template.products.reduce((sum, p) => {
    const price = Number(p.salePrice) || 0;
    const qty = Number(p.quantity) || 0;
    return sum + price * qty;
  }, 0);
};

const openMaterialModal = async () => {
  try {
    const res = await api.get('/api/franchise/products/list');
    allProducts.value = res.data.filter(product => product.isActive);
    isMaterialModalVisible.value = true;
  } catch (e) {
    toast.error('Không thể tải danh sách vật liệu.');
  }
};

const handleMaterialSelect = (selected) => {
  // Chế độ chỉnh sửa
  if (isEditMode.value && editableTemplate.value) {
    selected.forEach(product => {
      if (!editableTemplate.value.products.some(p => p.id === product.id)) {
        editableTemplate.value.products.push({
          ...product,
          quantity: product.quantity || 1
        });
      }
    });
  }
  // Chế độ đăng ký
  if (isRegisterMode.value) {
    selected.forEach(product => {
      if (!registerForm.value.details.some(p => p.productId === product.id)) {
        registerForm.value.details.push({
          productId: product.id,
          name: product.name,
          code: product.code,
          quantity: product.quantity || 1,
          purchaseUnit: product.unit,
          unit: product.unit
        });
      }
    });
  }
  isMaterialModalVisible.value = false;
};

const onTemplateSearch = () => {
  // Áp dụng ngay khi nhập (xử lý bằng watch)
};
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1001;
}

.modal-content {
  background: white;
  padding: 24px;
  border-radius: 8px;
  width: 90%;
  max-width: 500px;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #eee;
  padding-bottom: 16px;
  margin-bottom: 16px;
}

.modal-header h2 {
  margin: 0;
  font-size: 1.25rem;
}

.modal-header > div {
  display: flex;
  align-items: center;
  gap: 8px;
}

.manage-btn {
  background: #f0f0f0;
  border: 1px solid #ccc;
  padding: 4px 10px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.9rem;
}

.close-btn {
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
}

.template-list {
  list-style: none;
  padding: 0;
  margin: 0;
  max-height: 400px;
  overflow-y: auto;
}

.template-item {
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 6px;
  margin-bottom: 8px;
  cursor: pointer;
  transition: background-color 0.2s, border-color 0.2s;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.template-item:hover {
  background-color: #f5faff;
  border-color: #4066fa;
}

.template-name {
  font-weight: bold;
  font-size: 1rem;
  margin-bottom: 4px;
}

.template-description {
  font-size: 0.9rem;
  color: #666;
}

.delete-icon-btn {
  background: transparent;
  border: none;
  cursor: pointer;
  font-size: 1.2rem;
  padding: 4px;
}

.detail-header {
  margin-bottom: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid #eee;
}
.detail-header h3 {
  margin: 0 0 4px 0;
}
.detail-header p {
  margin: 0;
  font-size: 0.9rem;
  color: #666;
}

.product-list {
  list-style: none;
  padding: 0;
  margin: 0 0 24px 0;
  max-height: 250px;
  overflow-y: auto;
}

.product-item {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 12px 8px;
  border-bottom: 1px solid #f0f0f0;
}

.product-info-left {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.product-name-code {
  display: flex;
  align-items: baseline;
  gap: 6px;
}
.product-name {
  font-weight: bold;
}
.product-code {
  font-size: 0.8rem;
  color: #666;
  font-family: monospace;
}
.product-meta {
  font-size: 0.85rem;
  color: #888;
  display: flex;
  gap: 8px;
}
.product-info-right {
  text-align: right;
  flex-shrink: 0;
  padding-left: 16px;
}
.product-price {
  font-weight: 500;
}
.product-quantity {
  font-size: 0.9rem;
  color: #555;
  margin-top: 4px;
}

.detail-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.btn-secondary {
  padding: 8px 40px;
  border-radius: 6px;
  border: 1px solid;
  cursor: pointer;
  font-weight: bold;
  background-color: #fff;
  border-color: #ccc;
  color: #333;
}

.btn-primary {
  padding: 8px 40px;
  border-radius: 6px;
  border: 1px solid;
  cursor: pointer;
  font-weight: bold;
  background-color: #4066fa;
  border-color: #4066fa;
  color: #fff;
}

.loading-spinner {
    width: 40px;
    height: 40px;
    margin: 20px auto;
    border: 3px solid #f3f3f3;
    border-top: 3px solid #4066fa;
    border-radius: 50%;
    animation: spin 1s linear infinite;
}

.empty-state {
  text-align: center;
  padding: 20px;
  color: #666;
}

@keyframes spin {
    0% {
        transform: rotate(0deg);
    }

    100% {
        transform: rotate(360deg);
    }
}

.product-list.editable .product-item {
  align-items: center;
}

.product-edit-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.quantity-input-modal {
  width: 60px;
  padding: 4px 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  text-align: center;
}

.x-mark {
  margin: 0 2px;
  font-weight: 250;
  font-size: 0.8em;
}

.product-unit {
  font-size: 0.95em;
  color: #666;
}

.delete-btn-modal {
  background: #fff1f2;
  color: #dc2626;
  border: 1px solid #ffdde0;
  border-radius: 4px;
  padding: 4px 8px;
  cursor: pointer;
  font-size: 0.85rem;
}

/* Edit Form Styles */
.edit-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 24px;
}

.form-group {
  display: flex;
  flex-direction: column;
}

.form-group label {
  margin-bottom: 6px;
  font-weight: 600;
  font-size: 1rem;
  margin-top: 20px;
}

.form-input {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #ccc;
  border-radius: 6px;
  font-size: 0.9rem;
}

.form-input:focus {
  outline: none;
  border-color: #4066fa;
  box-shadow: 0 0 0 2px rgba(64, 102, 250, 0.1);
}

textarea.form-input {
  resize: vertical;
  min-height: 60px;
}

.product-list-title {
  font-size: 1rem;
  font-weight: 600;
  margin-top: 24px;
  margin-bottom: 8px;
  padding-bottom: 8px;
  border-bottom: 1px solid #eee;
}

.search-container-modal {
  display: flex;
  gap: 8px;
}
.search-input-modal {
  flex-grow: 1;
  padding: 8px 12px;
  border: 1px solid #ccc;
  border-radius: 6px;
}
.search-btn-modal {
  background: #4066fa;
    color: white;
    border: none;
    padding: 8px 20px;
    border-radius: 6px;
    cursor: pointer;
    font-size: 14px;
    font-weight: 600;
    margin-bottom: 10px;
    transition: background-color 0.2s;
}

.search-results-modal {
  list-style: none;
  padding: 0;
  margin: 8px 0 0 0;
  border: 1px solid #ddd;
  border-radius: 6px;
  max-height: 150px;
  overflow-y: auto;
}

.search-results-modal li {
  padding: 8px 12px;
  cursor: pointer;
  border-bottom: 1px solid #eee;
}
.search-results-modal li:last-child {
  border-bottom: none;
}
.search-results-modal li:hover {
  background-color: #f5faff;
}

.register-btn {
  background: #4066fa;
  color: #fff;
  border: none;
  padding: 8px 14px;
  border-radius: 6px;
  font-size: 0.95rem;
  font-weight: 600;
  margin-right: 8px;
  cursor: pointer;
}
.register-btn:hover {
  background: #3453c7;
}

.custom-modal-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.18);
  z-index: 2000;
  display: flex;
  align-items: center;
  justify-content: center;
}
.custom-modal.confirm-modal {
  background: #fff;
  border-radius: 16px;
  padding: 0 0 18px 0;
  min-width: 330px;
  box-shadow: 0 4px 24px rgba(0,0,0,0.13);
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
}
.modal-header-confirm {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 8px;
  padding: 22px 18px 0 18px;
  position: relative;
}
.modal-icon {
  font-size: 1.4rem;
  color: #e53935;
  margin-right: 4px;
}
.modal-title-confirm {
  font-size: 1rem;
  font-weight: 700;
  color: #e53935;
}
.modal-title-confirm.danger {
  color: #e53935;
}
.modal-close-btn {
  position: absolute;
  right: 24px;
  top: 28px;
  background: none;
  border: none;
  font-size: 1.7rem;
  color: #888;
  cursor: pointer;
  padding: 0;
  line-height: 1;
}
.modal-message-box.danger {
  background: #f8d7da;
  color: #b71c1c;
  border-radius: 10px;
  padding: 16px 12px;
  margin: 18px 18px 0 18px;
  font-size: 0.9rem;
  text-align: center;
  width: calc(100% - 36px);
}
.modal-actions-confirm {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  margin-top: 24px;
  width: 100%;
  padding-right: 18px;
}
.btn-cancel {
  background: #f5f5f5;
  color: #333;
  border: none;
  border-radius: 10px;
  padding: 8px 22px;
  font-size: 0.8rem;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.2s;
}
.btn-cancel:hover {
  background: #e0e0e0;
}
.btn-danger {
  background: #e53935;
  color: #fff;
  border: none;
  border-radius: 10px;
  padding: 8px 22px;
  font-size: 0.8rem;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.2s;
}
.btn-danger:hover {
  background: #b71c1c;
}

.template-search-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 18px 0 18px 0;
}
.template-search-input {
  flex: 1;
  padding: 8px 16px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 15px;
  background: #f6f7fa;
}
.template-search-input:focus {
  outline: none;
  border-color: #4066fa;
  box-shadow: 0 0 0 2px rgba(64, 102, 250, 0.1);
}
.template-search-btn {
  background: #fff;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  padding: 7px 13px;
  cursor: pointer;
  display: flex;
  align-items: center;
  transition: background 0.15s;
}
.template-search-btn:hover {
  background: #f5faff;
}

.template-detail-card {
  background: #f6faff;
  border: 1.5px solid #bcdcff;
  border-radius: 14px;
  padding: 15px 28px 5px 28px;
  margin-bottom: 28px;
  display: flex;
  flex-direction: column;
  box-shadow: 0 2px 8px rgba(64,102,250,0.04);
}
.template-detail-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}
.template-detail-title {
  font-size: 0.97rem;
  font-weight: 650;
  margin-bottom: 4px;
}
.template-detail-desc {
  color: #2a2a2a;
  font-size: 0.88rem;
  margin-bottom: 10px;
}
.template-detail-meta {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 0;
}
.badge {
  background: #eaf3ff;
  color: #4066fa;
  border-radius: 16px;
  font-size: 0.75rem;
  font-weight: 600;
  padding: 2px 8px;
  margin-left: -8px;
  display: inline-block;
}
.badge-green {
  background: #e6f9ed;
  color: #16a34a;
}
.template-detail-date {
  color: #888;
  font-size: 0.98rem;
  margin-left: 8px;
}
.template-detail-total {
  text-align: right;
  min-width: 120px;
}
.total-amount {
  color: #4066fa;
  font-size: 1rem;
  font-weight: 600;
  display: block;
}
.total-label {
  color: #888;
  font-size: 0.7rem;
  margin-top: 1.5px;
  display: block;
}
.material-list-section {
  margin-top: 18px;
  max-height: 320px;
  overflow-y: auto;
}
.material-list-title {
  color: #000000;
  font-weight: 650;
  font-size: 0.95rem;
  margin-bottom: 10px;
}
.material-list-row {
  background: #fff;
  border-radius: 10px;
  box-shadow: 0 1px 4px rgba(64,102,250,0.06);
  display: flex;
  align-items: center;
  padding: 9px 25px;
  margin-bottom: 12px;
  border: 1.5px solid #e3e8f0;
}
.material-index {
  font-weight: 600;
  color: #4154ff;
  background: #cbd6ff;
  border-radius: 50%;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1rem;
  margin-right: 18px;
  box-shadow: 0 2px 8px rgba(64,102,250,0.10);
  /* border: 2.5px solid #eaf3ff; */
  letter-spacing: 0.5px;
  transition: background 0.2s;
}
.material-info {
  flex: 1;
}
.material-name {
  font-weight: 600;
  font-size: 0.9rem;
  margin-right: 8px;
}
.material-code {
  font-weight: 600;
  color: #4066fa;
  background: #e6f0ff;
  border-radius: 6px;
  padding: 2px 4px;
  font-size: 0.7rem;
  margin-left: 6px;
}
.material-meta {
  color: #888;
  font-size: 0.78rem;
  margin-top: 4px;
}
.material-amount {
  text-align: right;
  min-width: 120px;
}
.amount-value {
  font-weight: 700;
  color: #222;
  font-size: 1.05rem;
}
.amount-meta {
  color: #5f5f5f;
  font-size: 0.85rem;
  margin-top: 2px;
}
.detail-actions-row {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  margin-top: 32px;
}

.edit-title {
  font-size: 1.18rem;
  font-weight: 700;
  margin-bottom: 18px;
  margin-top: 0;
}
.edit-info-card {
  background: #f7f8fa;
  border: 1.5px solid #e3e8f0;
  border-radius: 12px;
  padding: 24px 20px 18px 20px;
  margin-bottom: 24px;
}
.edit-info-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 18px;
}
.edit-info-icon {
  font-size: 1.15rem;
  color: #4066fa;
}
.edit-info-title {
  font-size: 1.05rem;
  font-weight: 600;
  color: #4066fa;
}

.edit-divider {
  border: none;
  border-top: 1px solid #ededed;
  margin: 12px 0 18px 0;
}
</style> 