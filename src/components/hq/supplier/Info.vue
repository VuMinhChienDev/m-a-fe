<script setup>
import { ref, computed, watch } from "vue";
import api from "@/lib/api";

import Breadcrumb from "@/components/hq/common/Breadcrumb.vue";
import InfoHeader from "@/components/hq/supplier/InfoHeader.vue";
import InfoForm from "@/components/hq/supplier/InfoForm.vue";
import PurchaseOrderInfo from "@/components/hq/purchaseorder/Info.vue";
import PurchaseOrderRegister from "@/components/hq/purchaseorder/PurchaseOrderRegister.vue";
import ProductListTable from '@/components/hq/supplier/ProductListTable.vue';
import ProductRegister from '@/components/hq/warehouse/ProductRegister.vue';
import ProductDetail from '@/components/hq/warehouse/ProductDetail.vue';

const props = defineProps({
  company: Object,
});

const supplier = ref(null);
const breadcrumbItems = ref(["TRANG CHỦ", "QUẢN LÝ NHÀ CUNG CẤP", "THÔNG TIN NHÀ CUNG CẤP"]);

const tabs = [
  {
    key: "supplier-info",
    label: "Thông tin nhà cung cấp",
    desc: "Có thể xem và quản lý thông tin cơ bản cũng như tình trạng hợp đồng của nhà cung cấp.",
  },
  {
    key: "purchase-order",
    label: "Quản lý đơn hàng",
    desc: "Có thể xem và quản lý tình trạng đơn hàng của nhà cung cấp này.",
  },
  {
    key: "material",
    label: "Quản lý vật tư",
    desc: "Quản lý vật tư theo nhà cung cấp.",
  },
];

const activeTab = ref("supplier-info");
const purchaseOrderViewMode = ref("list"); // 'list' hoặc 'register'
const materialViewMode = ref('list'); 

const pageTitle = computed(() => {
  if (activeTab.value === "purchase-order") {
    return purchaseOrderViewMode.value === "list" ? "Quản lý đơn hàng" : "Đăng ký đơn hàng";
  }
  const currentTab = tabs.find((t) => t.key === activeTab.value);
  return currentTab ? currentTab.label : "Thông tin nhà cung cấp";
});

const pageDesc = computed(() => {
  const currentTab = tabs.find((t) => t.key === activeTab.value);
  return currentTab ? currentTab.desc : "";
});

const selectedSupplierId = computed(() => props.company?.id);

watch(
  () => props.company,
  async (newCompany, oldCompany) => {
    if (newCompany && newCompany.id) {
      try {
        const { data } = await api.get(
          `/api/hq/suppliers/detail/${newCompany.id}`
        );
        supplier.value = data;
      } catch (e) {
        console.error("Không thể tải thông tin chi tiết nhà cung cấp:", e);
        supplier.value = null;
      }
    } else {
      supplier.value = null;
    }
    // Khi công ty thay đổi, nếu không phải là tab quản lý vật tư hoặc quản lý đơn hàng, reset về tab thông tin nhà cung cấp
    if (activeTab.value !== "material" && activeTab.value !== "purchase-order") {
      activeTab.value = "supplier-info";
    }
    purchaseOrderViewMode.value = "list";
    materialViewMode.value = 'list';
  },
  { immediate: true }
);

function handleShowRegister() {
  materialViewMode.value = 'register';
}
function handleRegisterDone() {
  materialViewMode.value = 'list';
}

function handleTabChange(tabKey) {
  activeTab.value = tabKey;
  purchaseOrderViewMode.value = "list"; // Reset về chế độ danh sách khi thay đổi tab
}

const updateBreadcrumb = (newItems) => {
  breadcrumbItems.value = newItems;
};
</script>

<template>
  <div class="info-container">
    <div class="breadcrumb-container">
      <Breadcrumb :items="breadcrumbItems" />
    </div>
    <div class="info-content">
      <div class="info-group">
        <InfoHeader
          :title="pageTitle"
          :desc="pageDesc"
          :tabs="tabs"
          :active-tab="activeTab"
          @tab-change="handleTabChange"
          @update-breadcrumb="updateBreadcrumb"
        />
        <div class="content-area">
          <div v-if="activeTab === 'supplier-info'">
            <InfoForm
              v-if="selectedSupplierId"
              :supplierId="selectedSupplierId"
            />
            <div v-else class="no-selection">
              <div class="no-selection-icon">🏢</div>
              <h3>Vui lòng chọn nhà cung cấp</h3>
              <p
                >Chọn nhà cung cấp từ danh sách bên trái để xem thông tin chi
                tiết.</p
              >
            </div>
          </div>
          <div v-else-if="activeTab === 'purchase-order'">
            <template v-if="selectedSupplierId">
              <div v-if="supplier">
                <PurchaseOrderInfo
                  v-if="purchaseOrderViewMode === 'list'"
                  :supplier="supplier"
                  :key="supplier.id"
                  @show-register-view="purchaseOrderViewMode = 'register'"
                />
                <PurchaseOrderRegister
                  v-if="purchaseOrderViewMode === 'register'"
                  :supplier="supplier"
                  @cancel-register="purchaseOrderViewMode = 'list'"
                />
              </div>
              <div v-else class="p-8 text-center text-gray-500">
                Đang tải thông tin nhà cung cấp...
              </div>
            </template>
            <div v-else class="no-selection">
              <div class="no-selection-icon">🏢</div>
              <h3>Vui lòng chọn nhà cung cấp</h3>
              <p>Chọn nhà cung cấp từ danh sách bên trái để xem danh sách đơn hàng.</p>
            </div>
          </div>
          <div v-else-if="activeTab === 'material'">
            <template v-if="selectedSupplierId">
              <ProductListTable
                v-if="materialViewMode === 'list'"
                :supplierId="selectedSupplierId"
                @show-register="handleShowRegister"
                />
                <ProductRegister
                v-else
                :supplierId="selectedSupplierId"
                @register-done="handleRegisterDone"
                @cancel="handleRegisterDone"
              />
            </template>
            <div v-else class="no-selection">
              <div class="no-selection-icon">🏢</div>
              <h3>Vui lòng chọn nhà cung cấp</h3>
              <p>Chọn nhà cung cấp từ danh sách bên trái để xem danh sách vật tư.</p>
            </div>
            <div v-else class="no-selection">
              <div class="no-selection-icon">🏢</div>
              <h3>Vui lòng chọn nhà cung cấp</h3>
              <p
                >Chọn nhà cung cấp từ danh sách bên trái để xem thông tin chi
                tiết.</p
              >
            </div>
          </div>
          <div
            v-else-if="activeTab === 'delivery-info'"
            class="p-8 text-center text-gray-500"
          >
            Chức năng quản lý giao hàng hiện đang được chuẩn bị.
          </div>
        </div>
      </div>
    </div>
  </div>
</template>


<style scoped>
.info-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  height: 100%;
  background-color: #f8f9fa;
}
.breadcrumb-container {
  padding: 16px 24px;
  background-color: #f8f9fa;
}
.info-content {
  flex: 1;
  overflow-y: auto;
  padding: 0 24px 24px;
}
.info-group {
  border-radius: 12px;
  overflow: hidden;
  background-color: #4066fa; /* For the header part */
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}
.content-area {
  background-color: white;
}
.no-selection {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 48px 0;
  color: #6c757d;
  background: #f8f9fa;
  border-radius: 12px;
  min-height: 320px;
}
.no-selection-icon {
  font-size: 48px;
  margin-bottom: 16px;
}
.no-selection h3 {
  margin: 0 0 8px 0;
  font-size: 20px;
  color: #212529;
  font-weight: 600;
}
.no-selection p {
  margin: 0;
  color: #6c757d;
  font-size: 15px;
}
</style>
