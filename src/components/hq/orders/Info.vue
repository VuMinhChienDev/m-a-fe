
<script setup>
import InfoHeader from './InfoHeader.vue';
import InfoForm from './list/InfoForm.vue';
import Breadcrumb from "@/components/hq/common/Breadcrumb.vue";
import { ref } from 'vue';

const props = defineProps({
  orders: Array,
});

const breadcrumbItems = ref(["TRANG CHỦ", "QUẢN LÝ CHI NHÁNH", "QUẢN LÝ ĐƠN HÀNG"]);
const updateBreadcrumb = (newItems) => {
  breadcrumbItems.value = newItems;
};
const tabs = [
  'BẢNG ĐIỀU KHIỂN',
  'THÔNG TIN CHI NHÁNH',
  'QUẢN LÝ ĐƠN HÀNG',
  'QUẢN LÝ TRẢ HÀNG',
  'QUẢN LÝ DOANH THU',
  'QUẢN LÝ KHO',
];
const activeTab = 2; // QUẢN LÝ ĐƠN HÀNG
</script>

<template>
  <div class="info-container">
    <div class="breadcrumb-container">
      <Breadcrumb :items="breadcrumbItems" />
    </div>

    <!-- Scrollable Content -->
    <div class="order-info-wrapper">
      <InfoHeader
        title="Quản lý đơn hàng"
        desc="Bạn có thể kiểm tra tình trạng đơn hàng theo chi nhánh."
        :tabs="tabs"
        :activeTab="activeTab"
        @update-breadcrumb="updateBreadcrumb"
      />
      <InfoForm :orders="orders" />
    </div>
  </div>
</template>


<style scoped>
.info-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #f8f9fa;
}

.order-info-wrapper {
  width: 100%;
  max-width: 1250px;
  margin: 0px auto;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 2px 16px 0 rgba(64, 102, 250, 0.06);
  padding: 0 0 32px 0;
}

.breadcrumb {
  padding: 20px 0 30px 100px;
  font-size: 14px;
  color: #6c757d;
}

</style> 