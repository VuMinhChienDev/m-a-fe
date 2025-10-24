<template>
  <div class="info-container">
    <div class="breadcrumb-container">
      <Breadcrumb :items="breadcrumbItems" />
    </div>
    <div class="info-content">
      <div class="header-banner">
        <div class="info-group">
          <InfoHeader
            :title="headerTitle"
            :desc="headerDesc"
            :tabs="['Bảng điều khiển', 'Quản lý vật tư', 'Quản lý tồn kho', 'Tình trạng nhập xuất kho']"
            :activeTab="currentTab"
            @change-tab="handleTabChange"
          />
          <!-- Hiển thị component đăng ký, chi tiết hoặc danh sách dựa trên đường dẫn URL -->
          <ProductRegister v-if="isRegisterPage" />
          <ProductDetail v-else-if="productId" :productId="productId" />
          <template v-else>
            <InfoForm v-if="activeTab === 0" :warehouseId="selectedWarehouseId" />
            <ProductListTable v-if="activeTab === 1" />
          </template>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import Breadcrumb from '@/components/hq/common/Breadcrumb.vue';
import InfoHeader from './InfoHeader.vue';
import InfoForm from './InfoForm.vue';
import ProductListTable from './ProductListTable.vue';
import ProductDetail from './ProductDetail.vue';
import ProductRegister from './ProductRegister.vue';

const props = defineProps({
  warehouse: Object,
});

const emit = defineEmits(['tab-changed']);
const route = useRoute();
const router = useRouter();

const activeTab = ref(route.query.tab ? parseInt(route.query.tab, 10) : 0);

const productId = computed(() => route.params.id || null);
const isRegisterPage = computed(() => route.path === '/warehouse/product/register');

// Thay đổi tiêu đề/mô tả/tab đang active dựa trên trạng thái URL
const headerTitle = computed(() => {
  if (isRegisterPage.value) return 'Đăng ký vật tư';
  if (productId.value) return 'Chi tiết vật tư';
  return ['Bảng điều khiển kho', 'Danh sách vật tư', 'Danh sách tồn kho', 'Tình trạng nhập xuất kho'][activeTab.value];
});

const headerDesc = computed(() => {
  if (isRegisterPage.value) return 'Đăng ký thông tin vật tư mới vào hệ thống.';
  if (productId.value) return 'Có thể xem thông tin chi tiết về vật tư.';
  return [
    'Cung cấp bảng điều khiển tiện lợi để quản lý kho.',
    'Có thể xem và quản lý danh sách vật tư.',
    'Có thể kiểm tra tình trạng tồn kho.',
    'Có thể kiểm tra lịch sử nhập xuất kho.',
  ][activeTab.value];
});

const currentTab = computed(() => {
  if (productId.value || isRegisterPage.value) return 1; // Kích hoạt tab 'Quản lý vật tư' khi ở trang chi tiết hoặc đăng ký
  return activeTab.value;
});

// Thay đổi đường dẫn Breadcrumb dựa trên trạng thái URL
const breadcrumbItems = computed(() => {
  if (isRegisterPage.value) {
    return ['TRANG CHỦ', 'Quản lý kho', 'Quản lý vật tư', 'Đăng ký vật tư'];
  }
  if (productId.value) {
    return ['TRANG CHỦ', 'Quản lý kho', 'Quản lý vật tư', 'Chi tiết vật tư'];
  }
  const tabBreadcrumbs = [
    ['TRANG CHỦ', 'Quản lý kho', 'Bảng điều khiển'],
    ['TRANG CHỦ', 'Quản lý kho', 'Quản lý vật tư'],
    ['TRANG CHỦ', 'Quản lý kho', 'Quản lý tồn kho'],
    ['TRANG CHỦ', 'Quản lý kho', 'Tình trạng nhập xuất kho'],
  ];
  return tabBreadcrumbs[activeTab.value];
});

// Xử lý sự kiện khi nhấn vào tab
const handleTabChange = tabIndex => {
  // Khi nhấn tab trong trang chi tiết hoặc đăng ký, chuyển về trang danh sách
  if (productId.value || isRegisterPage.value) {
    router.push({ path: '/warehouse', query: { tab: tabIndex } });
  } else {
    activeTab.value = tabIndex;
  }
};

watch(activeTab, newTab => {
  emit('tab-changed', newTab);
}, { immediate: true }); // Thực thi ngay lập tức để truyền thông tin tab ban đầu

const selectedWarehouseId = computed(() => props.warehouse?.id);
</script>

<style scoped>
.info-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #f8f9fa;
}
.breadcrumb-container {
  padding: 16px 24px 0 24px;
}
.info-content {
  flex: 1;
  overflow-y: auto;
  padding: 0 0 24px 0;
}
.header-banner {
  color: white;
  padding: 32px 24px 0 24px;
}
.info-group {
  background: transparent;
}
</style> 