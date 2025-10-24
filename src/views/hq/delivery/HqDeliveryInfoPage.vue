<template>
  <div class="info-container">
    <div class="breadcrumb-container">
      <Breadcrumb :items="breadcrumbItems" />
    </div>
    <div class="info-content-wrapper">
      <div class="info-wrapper">
        <InfoHeader
          :title="title"
          :desc="desc"
          :tabs="tabs"
          :activeTab="activeTabSwitch"
          @select-tab="updateTab"
          @update-breadcrumb="updateBreadcrumb"
        />
        <div class="toolbar">
          <SupplierSelector @supplier-selected="handleSupplierSelection" />
        </div>
        <div class="tab-content">
          <HqRequestedOrderList v-if="activeTabSwitch === 0" :supplierId="selectedSupplierId" />
          <HqCompletedOrderList v-if="activeTabSwitch === 1" :supplierId="selectedSupplierId" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import Breadcrumb from "@/components/hq/common/Breadcrumb.vue";
import InfoHeader from '@/components/hq/delivery/common/InfoHeader.vue';
import SupplierSelector from '@/components/hq/delivery/common/SupplierSelector.vue';
import HqRequestedOrderList from '@/components/hq/delivery/HqRequestedOrderList.vue';
import HqCompletedOrderList from '@/components/hq/delivery/HqCompletedOrderList.vue';

const breadcrumbItems = ref(["TRANG CHỦ", "QUẢN LÝ GIAO HÀNG", "SOẠN THẢO GIAO HÀNG"]);
const selectedSupplierId = ref(null);

const handleSupplierSelection = (supplierId) => {
  selectedSupplierId.value = supplierId;
};

const updateBreadcrumb = (newItems) => {
  breadcrumbItems.value = newItems;
};

const tabs = ['SOẠN THẢO GIAO HÀNG', 'DANH SÁCH GIAO HÀNG'];

const tabInfo = ref([
  { title: "SOẠN THẢO GIAO HÀNG", desc: "Có thể đăng ký thông tin giao hàng." },
  { title: "DANH SÁCH GIAO HÀNG", desc: "Có thể xem danh sách giao hàng đã hoàn tất." },
]);

const activeTabSwitch = ref(0);

const title = computed(() => tabInfo.value[activeTabSwitch.value]?.title || 'SOẠN THẢO GIAO HÀNG');
const desc = computed(() => tabInfo.value[activeTabSwitch.value]?.desc || 'Có thể đăng ký thông tin giao hàng.');

const updateTab = (index) => {
  activeTabSwitch.value = index;
};
</script>

<style scoped>
.info-container {
  display: flex;
  flex-direction: column;
  height: 100%;
}
.breadcrumb-container {
  padding: 16px 24px;
  background-color: #f8f9fa;
}
.info-content-wrapper {
  flex-grow: 1;
  padding: 24px;
  overflow-y: auto;
}
.info-wrapper {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}
.toolbar {
  padding: 16px 24px;
  border-bottom: 1px solid #e9ecef;
}
.tab-content {
  padding: 24px;
}
</style> 