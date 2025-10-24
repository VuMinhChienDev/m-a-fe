
<template>
  <div class="selector-container">
    <label for="supplier-select">Chọn nhà cung cấp:</label>
    <select id="supplier-select" v-model="selectedSupplier" @change="onSupplierChange" class="form-select">
      <option :value="null">Tất cả nhà cung cấp</option>
      <option v-for="supplier in suppliers" :key="supplier.id" :value="supplier.id">
        {{ supplier.name }}
      </option>
    </select>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import api from '@/lib/api';
import { useAuthStore } from '@/stores/auth';
import { useToast } from "@/composables/useToast";

const toast = useToast();

const emit = defineEmits(['supplier-selected']);
const auth = useAuthStore()

const suppliers = ref([]);
const selectedSupplier = ref(null);

const fetchSuppliers = async () => {
  if (!auth.isAuthenticated) {
    return;
  }
  try {
    const response = await api.get('/api/hq/suppliers/list'); // API danh sách nhà cung cấp sử dụng cho trụ sở chính
    suppliers.value = response.data;
  } catch (error) {
    console.error('Lấy danh sách nhà cung cấp thất bại:', error);
    toast.error('Không thể tải danh sách nhà cung cấp.');
  }
};

const onSupplierChange = () => {
  emit('supplier-selected', selectedSupplier.value);
};

onMounted(() => {
  fetchSuppliers();
  emit('supplier-selected', null); // Gửi sự kiện với lựa chọn 'Tất cả' khi khởi tạo
});
</script>


<style scoped>
.selector-container {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
}
.selector-container label {
  font-size: 14px;
  font-weight: 500;
}
.form-select {
  padding: 8px 12px;
  border: 1px solid #ced4da;
  border-radius: 4px;
  font-size: 14px;
}
</style> 