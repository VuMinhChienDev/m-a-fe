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

          <!-- Khu vực nội dung theo tab -->
        <div class="tab-content">
          <FranchiseDashboard v-if="activeTabSwitch === 0" />          <FranchiseInfo v-if="activeTabSwitch === 1" />

          <div v-if="activeTabSwitch === 2">
            <OrderRegister v-if="showOrderRegister" @back-to-list="showOrderRegister = false" />
            
            <div v-else-if="orderDetailId">
              <div v-if="loading"></div>
              <div v-else-if="!order">Không thể tải dữ liệu chi tiết đơn hàng.</div>
              <div v-else>
                <FrOrderActionButtons
                    :orderId="orderDetailId"
                    :rejectedReason="order?.rejectedReason"
                    :status="order?.status"
                    :delivery-info="{
                        deliveryCompany: order?.deliveryCompany,
                        name: order?.driverName,
                        phone: order?.driverPhone,
                        trackingNumber: order?.trackingNumber
                    }"
                    @refreshOrder="fetchOrderDetail"
                    @close="handleBackToList"
                />
                <OrderProgressBar :status="order?.status" />
                <FranchiseInfoCard :order="order" />
                <OrderInfoCard :order="order" />
                <OrderProductTable :products="order?.products" :totalAmount="order?.totalAmount" />
                <OrderDeliveryInfoCard :order="order" />
              </div>
            </div>

            <OrderList 
                v-else 
                :franchiseId="franchiseId" 
                :selectedFranchiseId="selectedFranchiseId"
                @show-order-detail="handleShowOrderDetail"
                @show-register-view="showOrderRegister = true" />
          </div>
          
          <div v-if="activeTabSwitch === 3">
            <!-- Chi tiết trả hàng -->
            <div v-if="returnDetailId">
              <div v-if="returnLoading">Đang tải...</div>
              <div v-else-if="!returnData">Không thể tải dữ liệu chi tiết trả hàng.</div>
              <div v-else>
                <!-- Nút quay lại -->
                <div class="detail-header">
                  <div class="spacer"></div>
                  <button @click="handleBackToReturnList" class="back-button">
                    <span class="icon">✕</span> Đóng
                  </button>
                </div>
                
                <!-- Sắp xếp các thành phần chi tiết trả hàng theo chiều dọc -->
                <ReturnProgressBar :status="returnData?.status" />
                <ReturnInfoCard :returnData="returnData" />
                <ProductTable 
                  :products="returnData?.returnProducts" 
                  :totalAmount="returnData?.totalAmount" 
                />
                <DeliveryInfoCard :returnData="returnData" />
              </div>
            </div>

            <!-- Danh sách trả hàng -->
            <ReturnList 
              v-else
              :franchiseId="franchiseId" 
              :selectedFranchiseId="selectedFranchiseId"
              @show-return-detail="handleShowReturnDetail"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import Breadcrumb from "@/components/hq/common/Breadcrumb.vue"
import InfoHeader from './InfoHeader.vue'
import FranchiseInfo from '@/components/franchise/info/FranchiseInfo.vue'
import FranchiseDashboard from '@/components/franchise/dashboard/FranchiseDashboard.vue'
import OrderList from '@/components/franchise/order/OrderList.vue'
import OrderRegister from '@/components/franchise/order/OrderRegister.vue'
import FrOrderActionButtons from '../order/button/FrOrderActionButtons.vue'
import OrderDeliveryInfoCard from '@/components/hq/orders/detail/DeliveryInfoCard.vue'
import OrderProgressBar from '@/components/hq/orders/detail/OrderProgressBar.vue'
import FranchiseInfoCard from '@/components/hq/orders/detail/FranchiseInfoCard.vue'
import DeliveryInfoCard from '@/components/franchise/return/detail/DeliveryInfoCard.vue'
import OrderInfoCard from '@/components/hq/orders/detail/OrderInfoCard.vue'
import OrderProductTable from '@/components/hq/orders/detail/ProductTable.vue'
import ProductTable from '@/components/franchise/return/detail/ProductTable.vue'
import ReturnList from '@/components/franchise/return/list/ReturnList.vue'
import ReturnProgressBar from '@/components/franchise/return/detail/ReturnProgressBar.vue'
import ReturnInfoCard from '@/components/franchise/return/detail/ReturnInfoCard.vue'
import api from '@/lib/api'

const props = defineProps({
  activeTab: String,
  franchiseId: [String, Number],
  selectedFranchiseId: [String, Number],
});

const emit = defineEmits(["tab-change"]);

const breadcrumbItems = ref(["HOME", "Quản lý chi nhánh", "Bảng điều khiển"]);

const updateBreadcrumb = (newItems) => {
  breadcrumbItems.value = newItems;
};

const tabs = [
  "Bảng điều khiển",
  "Thông tin chi nhánh",
  "Quản lý đơn hàng",
  "Quản lý trả hàng",
];

const tabInfo = ref([
  { title: "Bảng điều khiển", desc: "Đây là bảng điều khiển." },
  { title: "Thông tin chi nhánh", desc: "Bạn có thể quản lý thông tin chi nhánh." },
  { title: "Quản lý đơn hàng", desc: "Bạn có thể quản lý đơn hàng." },
  { title: "Quản lý trả hàng", desc: "Bạn có thể quản lý trả hàng." },
]);

const activeTabSwitch = ref(0);
const showOrderRegister = ref(false);
const orderDetailId = ref(null);
const order = ref(null);
const loading = ref(false);

// Trạng thái liên quan đến trả hàng
const returnDetailId = ref(null);
const returnData = ref(null);
const returnLoading = ref(false);

const route = useRoute();

const handleShowOrderDetail = (id) => {
  orderDetailId.value = id;
};

function handleBackToList() {
  orderDetailId.value = null;
  order.value = null;
};

// Handler xem chi tiết trả hàng
const handleShowReturnDetail = (id) => {
  returnDetailId.value = id;
};

// Trở về danh sách trả hàng
const handleBackToReturnList = () => {
  returnDetailId.value = null;
  returnData.value = null;
};

const fetchOrderDetail = async () => {
  if (!orderDetailId.value) return;
  loading.value = true;
  try {
    const response = await api.get(`/api/franchise/orders/${orderDetailId.value}`);
    order.value = response.data;
  } catch (error) {
    console.error('Error fetching order details:', error);
    order.value = null;
  } finally {
    loading.value = false;
  }
};

// Lấy dữ liệu chi tiết trả hàng
const fetchReturnDetail = async () => {
  if (!returnDetailId.value) return;
  returnLoading.value = true;
  try {
    const response = await api.get(`/api/franchise/return/${returnDetailId.value}`);
    returnData.value = response.data;
  } catch (error) {
    console.error('Error fetching return details:', error);
    returnData.value = null;
  } finally {
    returnLoading.value = false;
  }
};

watch(orderDetailId, (newId) => {
  if (newId) {
    fetchOrderDetail();
  }
});

// Phát hiện thay đổi ID chi tiết trả hàng
watch(returnDetailId, (newId) => {
  if (newId) {
    fetchReturnDetail();
  }
});

// Cập nhật activeTabSwitch khi giá trị props.activeTab thay đổi
watch(
  () => props.activeTab,
  (newValue) => {
    const tabIndex = tabs.findIndex((tab) => tab === newValue);
    if (tabIndex !== -1) {
      activeTabSwitch.value = tabIndex;
    }
  },
  { immediate: true }
);

// Đặt lại view khi activeTab không phải là 'Quản lý đơn hàng'
watch(
  () => activeTabSwitch.value,
  (newTabIndex) => {
    if (newTabIndex !== 2) {
      showOrderRegister.value = false;
      orderDetailId.value = null;
    }
    // Đặt lại chi tiết trả hàng khi không phải tab quản lý trả hàng
    if (newTabIndex !== 3) {
      returnDetailId.value = null;
      returnData.value = null;
    }
  }
);

const title = computed(() => {
  if (activeTabSwitch.value === 2 && showOrderRegister.value) {
    return "Đăng ký đơn hàng";
  }
  if (activeTabSwitch.value === 2 && orderDetailId.value) {
    return "Chi tiết đơn hàng";
  }
  if (activeTabSwitch.value === 3 && returnDetailId.value) {
    return "Chi tiết trả hàng";
  }
  
  return tabInfo.value[activeTabSwitch.value]?.title || "Bảng điều khiển";
});

const desc = computed(() => {
  if (activeTabSwitch.value === 2 && showOrderRegister.value) {
    return "Bạn có thể đăng ký nguyên liệu cần đặt hàng.";
  }
  if (activeTabSwitch.value === 2 && orderDetailId.value) {
    return "Kiểm tra chi tiết đơn hàng.";
  }
  if (activeTabSwitch.value === 3 && returnDetailId.value) {
    return "Kiểm tra chi tiết trả hàng.";
  }
  return tabInfo.value[activeTabSwitch.value]?.desc || "Đây là bảng điều khiển.";
});

const updateTab = (newTabIndex) => {
  activeTabSwitch.value = newTabIndex;
  const selectedTab = tabs[newTabIndex];
  emit("tab-change", selectedTab);
};

onMounted(() => {
  // Tự động mở chi tiết khi có tab quản lý đơn hàng + orderId trong query
  if (route.query.tab === 'Quản lý đơn hàng' && route.query.orderId) {
    activeTabSwitch.value = 2;
    orderDetailId.value = route.query.orderId;
    fetchOrderDetail();
  }
});

watch(
  () => [route.query.tab, route.query.orderId],
  ([tab, orderId]) => {
    if (tab === 'Quản lý đơn hàng' && orderId) {
      activeTabSwitch.value = 2;
      orderDetailId.value = orderId;
      fetchOrderDetail();
    }
  }
);
</script>

<style scoped>
.info-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #f8f9fa;
  overflow: hidden;
}

.breadcrumb-container {
  flex-shrink: 0;
  padding: 15px 30px;
  background: #f8f9fa;
}

.info-content-wrapper {
  flex: 1;
  overflow-y: auto;
  padding: 0 24px 24px 24px;
}

.info-wrapper {
  width: 100%;
  max-width: 1250px;
  margin: 0 auto;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 2px 16px 0 rgba(64, 102, 250, 0.06);
  min-height: fit-content;
}

.tab-content {
  padding: 32px;
}

.content-section {
  background: #f8f9fa;
  padding: 24px;
  border-radius: 8px;
  border: 1px solid #e9ecef;
}

.content-section h3 {
  margin: 0 0 16px 0;
  color: #212529;
  font-size: 1.25rem;
  font-weight: 600;
}

.content-section p {
  margin: 0;
  color: #6c757d;
  line-height: 1.5;
}

.detail-header {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  margin-bottom: 16px;
}

.spacer {
  flex: 1;
}

.back-button {
  display: flex;
  align-items: center;
  gap: 6px;
  border: 2px solid #bbdefb;
  color: #1976d2;
  background: #fff;
  border-radius: 8px;
  padding: 5px 14px;
  font-size: 13px;
  font-weight: 600;
  min-width: 60px;
  min-height: 35px;
  cursor: pointer;
  transition: background 0.15s, color 0.15s, border 0.15s;
  box-shadow: none;
}

.back-button .icon {
  font-size: 13px;
  vertical-align: middle;
  margin-right: 4px;
  color: #1976d2;
}

.back-button:hover {
  background: #f0f7ff;
  color: #1976d2;
  /* border-color: #1565c0; */
}
</style>