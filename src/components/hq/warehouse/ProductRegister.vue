<template>
  <div class="detail-form-card">
    <div class="card-header">
      <div class="detail-form-title"></div>
    </div>
    <div class="detail-form-supplier">
      Nhà cung cấp
      <select v-model="formData.supplierId" class="form-select" :disabled="!!props.supplierId">
        <option value="">Chọn nhà cung cấp</option>
        <option v-for="s in suppliers" :key="s.id" :value="s.id">{{ s.name }}</option>
      </select>
    </div>
    <div class="detail-form-grid">
      <div class="form-col">
        <div class="form-row">
          <label>Mã vật tư</label>
          <input type="text" v-model="formData.code" placeholder="Nhập mã vật tư" />
        </div>
        <div class="form-row">
          <label>Quy cách</label>
          <input type="text" v-model="formData.spec" placeholder="Nhập quy cách" />
        </div>
        <div class="form-row">
          <label>Đơn vị tồn kho</label>
          <input type="text" v-model="formData.unit" placeholder="Nhập đơn vị tồn kho" />
        </div>
        <div class="form-row">
          <label>Loại vật tư</label>
          <select v-model="formData.productTypeId" class="form-select">
            <option value="">Chọn loại vật tư</option>
            <option v-for="opt in typeOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
          </select>
        </div>
        <div class="form-row">
          <label>Giá mua</label>
          <input type="number" v-model.number="formData.purchasePrice" placeholder="Nhập giá mua" />
        </div>
        <div class="form-row">
          <label>Trạng thái sử dụng</label>
          <select v-model="formData.isActive" class="form-select">
            <option :value="true">Có</option>
            <option :value="false">Không</option>
          </select>
        </div>
      </div>
      <div class="form-col">
        <div class="form-row">
          <label>Tên vật tư</label>
          <input type="text" v-model="formData.name" placeholder="Nhập tên vật tư" />
        </div>
        <div class="form-row">
          <label>Đơn vị mua</label>
          <input type="text" v-model="formData.purchaseUnit" placeholder="Nhập đơn vị mua" />
        </div>
        <div class="form-row">
          <label>Phân loại vật tư</label>
          <select v-model="formData.productGroupId" class="form-select">
            <option value="">Chọn phân loại vật tư</option>
            <option v-for="opt in groupOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
          </select>
        </div>
        <div class="form-row">
          <label>Thuộc tính vật tư</label>
          <select v-model="formData.productAttributeId" class="form-select">
            <option value="">Chọn thuộc tính vật tư</option>
            <option v-for="opt in attrOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
          </select>
        </div>
        <div class="form-row">
          <label>Giá bán</label>
          <input type="number" v-model.number="formData.salePrice" placeholder="Nhập giá bán" />
        </div>
      </div>
    </div>
    <div class="detail-form-btns">
      <button class="btn-outline" @click="cancelRegister">Hủy</button>
      <button class="btn-blue" @click="saveProduct">Đăng ký</button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import api from '@/lib/api';
import { useToast } from "@/composables/useToast";

const toast = useToast();

const props = defineProps({
  supplierId: {
    type: [String, Number],
    default: null,
  },
});

const router = useRouter();
const route = useRoute();

const formData = ref({
  code: '',
  name: '',
  spec: '',
  unit: '',
  purchaseUnit: '',
  purchasePrice: null,
  salePrice: null,
  isActive: true,
  supplierId: props.supplierId || null,
  productGroupId: null,
  productTypeId: null,
  productAttributeId: null,
});

const suppliers = ref([]);

const PRODUCT_TYPE_MAP = {
  1: 'Nguyên liệu thô',
  2: 'Sản phẩm',
  3: 'Hàng lưu kho',
  4: 'Vật tư tiêu hao',
  5: 'Vật tư thiết bị',
  6: 'Quà tặng',
  7: 'Khác',
};
const PRODUCT_GROUP_MAP = { 1: 'Nhiệt độ thường', 2: 'Lạnh', 3: 'Đông lạnh', 4: 'Khác' };
const PRODUCT_ATTRIBUTE_MAP = {
  1: 'Thực phẩm tươi',
  2: 'Thực phẩm không tươi',
  3: 'Phi thực phẩm',
};

const typeOptions = computed(() => Object.entries(PRODUCT_TYPE_MAP).map(([value, label]) => ({ value: Number(value), label })));
const groupOptions = computed(() => Object.entries(PRODUCT_GROUP_MAP).map(([value, label]) => ({ value: Number(value), label })));
const attrOptions = computed(() => Object.entries(PRODUCT_ATTRIBUTE_MAP).map(([value, label]) => ({ value: Number(value), label })));

const fetchSuppliers = async () => {
  try {
    const { data } = await api.get('/api/hq/suppliers/list');
    suppliers.value = data.map(s => ({ ...s, id: Number(s.id) }));
  } catch (error) {
    console.error('Không thể tải danh sách nhà cung cấp:', error);
    toast.error('Tải danh sách nhà cung cấp thất bại.');
  }
};

const emit = defineEmits(['register-done', 'cancel']);

function cancelRegister() {
  if (confirm('Bạn có muốn hủy đăng ký không?')) {
    emit('cancel');
  }
}

async function saveProduct() {
  // Kiểm tra các trường bắt buộc
  if (!formData.value.code || !formData.value.name) {
    toast.warning('Mã vật tư và tên vật tư là các trường bắt buộc.');
    return;
  }

  if (!formData.value.supplierId) {
    toast.warning('Vui lòng chọn nhà cung cấp.');
    return;
  }

  const payload = {
    code: formData.value.code,
    name: formData.value.name,
    purchasePrice: formData.value.purchasePrice || 0,
    salePrice: formData.value.salePrice || 0,
    unit: formData.value.unit || '',
    spec: formData.value.spec || '',
    purchaseUnit: formData.value.purchaseUnit || '',
    active: formData.value.isActive,
    supplierId: formData.value.supplierId,
    productGroupId: formData.value.productGroupId || null,
    productTypeId: formData.value.productTypeId || null,
    productAttributeId: formData.value.productAttributeId || null,
  };
  
  try {
    await api.post('/api/hq/products', payload);
    toast.success('Vật tư đã được đăng ký thành công.');
    emit('register-done');
  } catch (error) {
    console.error('Không thể tạo vật tư:', error);
    toast.error(`Đăng ký vật tư thất bại: ${error.response?.data?.message || error.message}`);
  }
}

onMounted(async () => {
  await fetchSuppliers();
  let sid = props.supplierId;
  if (!sid && route.query.supplierId) {
    sid = route.query.supplierId;
  }
  if (sid) {
    formData.value.supplierId = sid;
  }
});
</script>

<style scoped>
.detail-form-card {
  background: #fff;
  border-radius: 0 0 16px 16px;
  box-shadow: 0 2px 8px 0 rgba(64, 102, 250, 0.03);
  padding: 32px 60px 24px 60px;
  margin-top: 0;
  margin-bottom: 0;
  color: #222;
}
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
.detail-form-title {
  font-size: 1.05rem;
  font-weight: bold;
  margin-bottom: 0;
  color: #222;
}
.detail-form-supplier {
  font-size: 0.98rem;
  margin-bottom: 24px;
  color: #222;
}
.detail-form-supplier .form-select {
  margin-left: 8px;
  width: 180px;
  height: 28px;
  font-size: 0.92rem;
  border-radius: 6px;
}
.detail-form-grid {
  display: flex;
  gap: 32px;
  margin-bottom: 12px;
}
.form-col {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 10px;
  color: #222;
  font-family: inherit;
}
.form-row {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 8px;
}
.form-row label {
  font-size: 0.92rem;
  color: #222;
  margin-bottom: 1px;
  font-weight: 500;
}
.form-row input, .form-select {
  height: 28px;
  border: 1px solid #e2e4ea;
  border-radius: 6px;
  padding: 0 10px;
  font-size: 0.92rem;
  background: #fff;
  color: #222;
  font-family: inherit;
}
.detail-form-btns {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
  margin-top: 24px;
  margin-bottom: 0;
}
.btn-blue {
  background: #4066fa;
  color: #fff;
  border: none;
  border-radius: 6px;
  padding: 0 16px;
  font-size: 0.95rem;
  font-weight: 500;
  cursor: pointer;
  height: 30px;
  transition: background 0.2s;
}
.btn-blue:hover {
  background: #2746b6;
}
.btn-outline {
  background: #fff;
  color: #4066fa;
  border: 1px solid #b7c4f8;
  border-radius: 6px;
  padding: 0 16px;
  font-size: 0.95rem;
  font-weight: 500;
  cursor: pointer;
  height: 30px;
  transition: background 0.2s, color 0.2s;
}
.btn-outline:hover {
  background: #4066fa10;
  color: #2746b6;
}
</style> 