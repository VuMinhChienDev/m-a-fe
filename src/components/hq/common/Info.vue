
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

                <div class="tab-content">
          <FranchiseDashboard
            v-if="activeTabSwitch === 0"
            :in-progress-order="dashboardCardData.inProgressOrder"
            :in-progress-approval="dashboardCardData.inProgressApproval"
            :completed-order="dashboardCardData.completedOrder"
            :sidebarTab="props.sidebarTab"
            :orderAmountChartData="orderAmountChartData"
            :productOrderChartData="productOrderChartData"
            :returnProductChartData="returnProductChartData"
          />

          <!-- Biểu đồ thống kê số tiền đặt hàng theo tháng (theo chi nhánh/theo tháng) -->
          <div v-if="activeTabSwitch === 0" class="stats-graph-section">
            <div class="stats-tab-bar">
              <button class="stats-tab-btn" :class="{ active: statsTab === 0 }" @click="selectStatsTab(0)">Phân tích số tiền đặt hàng</button>
              <button class="stats-tab-btn" :class="{ active: statsTab === 1 }" @click="selectStatsTab(1)">Phân tích theo nguyên vật liệu</button>
            </div>

            <div class="doughnut-top-row">
  <div class="doughnut-top-right" v-if="statsTab === 1 || !props.selectedFranchiseId">
    <label style="font-weight:500; margin-right:8px;">Chọn tháng:</label>
    <select v-model="selectedMonth" @change="handleMonthChange" class="month-dropdown">
      <option v-for="m in 12" :key="m" :value="m">{{ m }} tháng</option>
    </select>
  </div>
</div>

            <div class="stats-graph-card">
              <template v-if="statsTab === 0">
                <div style="text-align:center; margin-bottom: 12px;">
                  <h3 style="margin:0; display:inline-block; font-weight:700; font-size:1.15rem;">Tổng số tiền đặt hàng theo tháng</h3>
                  <button
                    v-if="props.selectedFranchiseId"
                    @click="toggleTrend"
                    :class="['trend-btn', { active: trendVisible }]"
                    style="margin-left: 10px; vertical-align: middle;"
                  >
                    {{ trendVisible ? 'Ẩn xu hướng' : 'Xem xu hướng' }}
                  </button>
                </div>
                <FranchiseOrderAmountBar
                  v-if="props.selectedFranchiseId"
                  :chart-data="orderAmountChartData"
                  :trend-visible="trendVisible"
                  :selected-franchise-id="props.selectedFranchiseId"
                />
                <OrderAmountBarChart
                  v-else
                  :chart-data="orderAmountChartData"
                  :month="selectedMonth"
                  :is-franchise-selected="false"
                  :trend-visible="trendVisible"
                  @month-change="handleMonthChange"
                />
              </template>

              <template v-else-if="statsTab === 1">
                <div class="doughnut-charts-row">
                  <div class="doughnut-chart-col">
                    <h3 class="doughnut-title">Số lượng đặt hàng theo nguyên vật liệu</h3>
                    <span class="doughnut-desc">Tỷ lệ đặt hàng theo nguyên vật liệu trong tháng {{ selectedMonth }}</span>
                    <FranchiseProductOrderDoughnut
                      v-if="props.selectedFranchiseId"
                      :chart-data="productOrderChartData"
                      :month="selectedMonth"
                      :selected-franchise-id="props.selectedFranchiseId"
                      @month-change="handleMonthChange"
                    />
                    <ProductOrderDoughnutChart
                      v-else
                      :chart-data="productOrderChartData"
                      :month="selectedMonth"
                      :is-franchise-selected="false"
                      :selected-franchise-id="props.selectedFranchiseId"
                      @month-change="handleMonthChange"
                    />
                    </div>
                    
                  <div class="doughnut-chart-col">
                    <h3 class="doughnut-title">Số lượng trả hàng theo nguyên vật liệu</h3>
                    <span class="doughnut-desc">Tỷ lệ trả hàng theo nguyên vật liệu trong tháng {{ selectedMonth }}</span>
                    <FranchiseReturnProductDoughnut
                      v-if="props.selectedFranchiseId"
                      :chart-data="returnProductChartData"
                      :month="selectedMonth"
                      :selected-franchise-id="props.selectedFranchiseId"
                      @month-change="handleMonthChange"
                    />
                    <ReturnProductDoughnutChart
                      v-else
                      :chart-data="returnProductChartData"
                      :month="selectedMonth"
                      :is-franchise-selected="false"
                      :selected-franchise-id="props.selectedFranchiseId"
                      @month-change="handleMonthChange"
                    />
                  </div>
                </div>
              </template>
            </div>
          </div>

          <FranchiseInfo v-else-if="activeTabSwitch === 1" :selectedFranchiseId="selectedFranchiseId" />

          <OrderList
            v-else-if="activeTabSwitch === 2 && !orderDetailId"
            :franchiseId="franchiseId"
            :selectedFranchiseId="selectedFranchiseId"
            @show-order-detail="handleShowOrderDetail"
          />

          <div v-else-if="activeTabSwitch === 2 && orderDetailId">
            <div v-if="loading"></div>
            <div v-else-if="!order">Không thể tải dữ liệu chi tiết đơn hàng.</div>
            <div v-else>
              <!-- Các thành phần chi tiết -->
              <OrderActionButtons
                :orderId="orderDetailId"
                :rejectedReason="order?.rejectedReason"
                :status="order?.status"
                :delivery-info="{
                  deliveryCompany: order?.deliveryCompany,
                  name: order?.driverName,
                  phone: order?.driverPhone,
                  trackingNumber: order?.trackingNumber
                }"
                :order="order"
                @refreshOrder="fetchOrderDetail"
                @close="handleBackToList"
              />
              <OrderProgressBar :status="order?.status" />
              <FranchiseInfoCard :order="order" />
              <OrderInfoCard :order="order" />
              <ProductTable :products="order?.products" :totalAmount="order?.totalAmount" />
              <DeliveryInfoCard :order="order" />
              <PaymentInfoCard :order="order" />
            </div>
          </div>

          <ReturnList
            v-else-if="activeTabSwitch === 3 && !returnDetailId"
            :franchiseId="franchiseId"
            :selectedFranchiseId="selectedFranchiseId"
            @select-return="handleShowReturnDetail"
          />

          <div v-else-if="activeTabSwitch === 3 && returnDetailId">
            <div v-if="returnLoading"></div>
            <div v-else-if="!returnDetail">Không thể tải dữ liệu chi tiết trả hàng.</div>
            <div v-else>
              <!-- Các thành phần chi tiết trả hàng -->
                <!-- Thanh thao tác chế độ xem xét -->
                <div class="review-action-bar" v-if="isEditing">
                                <button class="btn review-cancel" @click="handleCancelEdit">Hủy</button>
                                <button class="btn review-complete" @click="handleReviewCompleted">Hoàn tất xem xét</button>
                            </div>
            <!-- Trạng thái bình thường: ReturnActionButtons hiển thị các nút xem xét/từ chối, ẩn trong chế độ xem xét -->
              <ReturnActionButtons
                v-if="!isEditing"
                :returnId="returnDetailId"
                :rejectedReason="returnDetail?.rejectedReason"
                :status="returnDetail?.status"
                :isEditing="isEditing"
                :returnData="returnDetail"
                @update:isEditing="val => { isEditing = val; if (val) startEdit(); }"
                @refreshReturn="fetchReturnDetail"
                @close="handleReturnBackToList"
              />
              <ReturnProgressBar :status="returnDetail?.status" />
              <ReturnFranchiseInfoCard :returnData="returnDetail" />
              <ReturnInfoCard
                                :returnData="returnDetail"
                                :isEditing="isEditing"
                                :rejectReason="editRejectReason"
                                @update:rejectReason="val => editRejectReason = val"
                            />
                            <ReturnProductTable
                                :products="editProducts"
                                :totalAmount="returnDetail?.totalAmount"
                                :isEditable="isEditing"
                                @update:products="val => editProducts = val"
                />
              <ReturnDeliveryInfoCard :returnData="returnDetail" />
              <ReturnApprovalInfoCard :returnData="returnDetail" />
            </div>
                    </div>
                </div>
            </div>
        </div>
        <ReviewIncompleteModal :visible="isReviewIncompleteModalVisible" @close="isReviewIncompleteModalVisible = false" />
    </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import Breadcrumb from "@/components/hq/common/Breadcrumb.vue"
import InfoHeader from '../orders/InfoHeader.vue'
import OrderList from '../orders/list/OrderList.vue'
import FranchiseInfo from '../franchise/FranchiseInfo.vue'
import OrderProgressBar from '../orders/detail/OrderProgressBar.vue'
import FranchiseInfoCard from '../orders/detail/FranchiseInfoCard.vue'
import DeliveryInfoCard from '../orders/detail/DeliveryInfoCard.vue'
import ReturnDeliveryInfoCard from '../return/detail/DeliveryInfoCard.vue'
import OrderInfoCard from '../orders/detail/OrderInfoCard.vue'
import PaymentInfoCard from '../orders/detail/PaymentInfoCard.vue'
import ProductTable from '../orders/detail/ProductTable.vue'
import ReturnProductTable from '../return/detail/ProductTable.vue'
import OrderActionButtons from '../orders/detail/OrderActionButtons.vue'
import ReturnList from '../return/list/ReturnList.vue'
import ReturnActionButtons from '../return/detail/ReturnActionButtons.vue'
import ReturnProgressBar from '../return/detail/ReturnProgressBar.vue'
import ReturnInfoCard from '../return/detail/ReturnInfoCard.vue'
import ApprovalInfoCard from '../return/detail/ApprovalInfoCard.vue'
import ReturnApprovalInfoCard from '../return/detail/ApprovalInfoCard.vue'
import ReturnFranchiseInfoCard from '../return/detail/FranchiseInfoCard.vue'
import FranchiseDashboard from '@/components/hq/franchise/dashboard/FranchiseDashboard.vue'
import OrderAmountBarChart from '@/components/hq/franchise/dashboard/OrderAmountBarChart.vue'
import FranchiseOrderAmountBar from '@/components/hq/franchise/dashboard/FranchiseOrderAmountBar.vue'
import ReturnProductDoughnutChart from '@/components/hq/franchise/dashboard/ReturnProductDoughnutChart.vue'
import FranchiseReturnProductDoughnut from '@/components/hq/franchise/dashboard/FranchiseReturnProductDoughnut.vue'
import ProductOrderDoughnutChart from '@/components/hq/franchise/dashboard/ProductOrderDoughnutChart.vue'
import FranchiseProductOrderDoughnut from '@/components/hq/franchise/dashboard/FranchiseProductOrderDoughnut.vue'
import ReviewIncompleteModal from '../return/modal/ReviewIncompleteModal.vue'

import api from '@/lib/api'

const props = defineProps({
    activeTab: String,
    franchiseId: [String, Number],
    selectedFranchiseId: [String, Number],
    sidebarTab: { type: String, default: 'mine' } // 'mine' or 'team', cần thì truyền từ parent
})

const emit = defineEmits(['tab-change', "select-tab"])

const breadcrumbItems = ref(["HOME", "Quản lý chi nhánh", "Bảng điều khiển"])

const updateBreadcrumb = (newItems) => {
    breadcrumbItems.value = newItems
}

const tabs = [
    'Bảng điều khiển',
    'Thông tin chi nhánh',
    'Quản lý đơn hàng',
    'Quản lý trả hàng'
]

const tabInfo = ref([
    { title: "Bảng điều khiển", desc: "Đây là bảng điều khiển." },
    { title: "Thông tin chi nhánh", desc: "Quản lý thông tin chi nhánh." },
    { title: "Quản lý đơn hàng", desc: "Quản lý các đơn hàng." },
    { title: "Quản lý trả hàng", desc: "Quản lý các yêu cầu trả hàng." }
])

const activeTabSwitch = ref(0)

// Cập nhật activeTabSwitch khi props.activeTab thay đổi
watch(
    () => props.activeTab,
    (newValue) => {
        const tabIndex = tabs.findIndex(tab => tab === newValue)
        if (tabIndex !== -1) {
            activeTabSwitch.value = tabIndex
        }
    },
    { immediate: true }
)

const showOrderRegister = ref(false)

// Khi activeTab không phải là 'Quản lý đơn hàng', đặt lại chế độ xem danh sách
watch(
    () => activeTabSwitch.value,
    (newTabIndex) => {
        if (newTabIndex !== 2) {
            showOrderRegister.value = false
        }
    }
)

const title = computed(() => {
    if (activeTabSwitch.value === 2 && showOrderRegister.value) {
        return "Đăng ký đơn hàng"
    }
    return tabInfo.value[activeTabSwitch.value]?.title || 'Bảng điều khiển'
})
const desc = computed(() => {
    if (activeTabSwitch.value === 2 && showOrderRegister.value) {
        return "Có thể đăng ký nguyên vật liệu cho đơn hàng."
    }
    if (activeTabSwitch.value === 2 && orderDetailId.value) {
    return "Xem chi tiết đơn hàng.";
    }
    return tabInfo.value[activeTabSwitch.value]?.desc || 'Đây là bảng điều khiển.'
})

const dashboardCardData = ref({
  inProgressOrder: { count: 0, diff: 0 },
  inProgressApproval: { count: 0, diff: 0 },
  completedOrder: { count: 0, diff: 0 }
})

const dashboardStats = ref({
  todayOrder: 0,
  monthSales: 0,
  lowStock: 0,
  returnRequest: 0,
})

const orderAmountChartData = ref([])
const returnProductChartData = ref([])
const productOrderChartData = ref([])

function getPrevMonth() {
  const now = new Date();
  let month = now.getMonth();
  if (month === 0) month = 12;
  return { month };
}

const selectedYear = ref(new Date().getFullYear())
const selectedMonth = ref(getPrevMonth().month)

const trendVisible = ref(false)
function toggleTrend() {
  trendVisible.value = !trendVisible.value
}

// Khi bỏ chọn chi nhánh (chọn tất cả), đặt trendVisible về false và selectedMonth về tháng trước
watch(
  () => props.selectedFranchiseId,
  (newVal, oldVal) => {
    if (!newVal && trendVisible.value) {
      trendVisible.value = false;
    }
    selectedMonth.value = getPrevMonth().month;
  }
)

function handleMonthChange(event) {
  selectedMonth.value = Number(event.target.value)
  fetchOrderAmountStats()
  fetchReturnProductStats()
  fetchProductOrderStats()
}
function handleYearChange(year) {
  selectedYear.value = year
  fetchOrderAmountStats()
}

async function fetchOrderAmountStats() {
  try {
    let url = ''
    let params = { year: selectedYear.value, month: selectedMonth.value }
    
    if (props.sidebarTab === 'team') {
      if (props.selectedFranchiseId) {
        // Khi chọn chi nhánh cụ thể trong chế độ phòng ban
        url = `/api/hq/statistics/franchise/order-amount/department/${props.selectedFranchiseId}`
        params = {} // Xóa tham số year, month (lấy toàn bộ 1-12 tháng)
      } else {
        // Khi xem toàn bộ trong chế độ phòng ban
        url = '/api/hq/statistics/franchise/order-amount/department'
      }
    } else if (props.selectedFranchiseId) {
      // Khi chọn chi nhánh cụ thể trong chế độ nhân viên
      url = `/api/hq/statistics/franchise/order-amount/manager/${props.selectedFranchiseId}`
      params = { year: selectedYear.value, month: selectedMonth.value }
    } else {
      // Khi xem toàn bộ trong chế độ nhân viên
      url = '/api/hq/statistics/franchise/order-amount/manager'
    }
    
    const { data } = await api.get(url, { params })
    
    if (props.selectedFranchiseId) {
      orderAmountChartData.value = data || []
    } else {
      orderAmountChartData.value = (data || []).map(item => ({
        franchiseName: item.franchiseName || item.name || item.franchise || item.franchise_id || 'Chi nhánh',
        orderAmount: item.orderAmount || item.amount || 0
      }))
    }
  } catch (e) {
    orderAmountChartData.value = []
  }
}

async function fetchReturnProductStats() {
  try {
    let url = ''
    let params = { year: selectedYear.value, month: selectedMonth.value }
    
    if (props.sidebarTab === 'team') {
      if (props.selectedFranchiseId) {
        // Khi chọn chi nhánh cụ thể trong chế độ phòng ban
        url = `/api/hq/statistics/franchise/return-product/department/${props.selectedFranchiseId}`
        params = {} // Xóa tham số year, month (lấy toàn bộ 1-12 tháng)
      } else {
        // Khi xem toàn bộ trong chế độ phòng ban
        url = '/api/hq/statistics/franchise/return-product/department'
      }
    } else if (props.selectedFranchiseId) {
      // Khi chọn chi nhánh cụ thể trong chế độ nhân viên
      url = `/api/hq/statistics/franchise/return-product/manager/${props.selectedFranchiseId}`
      params = { year: selectedYear.value, month: selectedMonth.value }
    } else {
      // Khi xem toàn bộ trong chế độ nhân viên
      url = '/api/hq/statistics/franchise/return-product/manager'
    }
    
    const { data } = await api.get(url, { params })
    returnProductChartData.value = data || []
  } catch (e) {
    returnProductChartData.value = []
  }
}

async function fetchProductOrderStats() {
  try {
    let url = ''
    let params = { year: selectedYear.value, month: selectedMonth.value }
    
    if (props.sidebarTab === 'team') {
      if (props.selectedFranchiseId) {
        // Khi chọn chi nhánh cụ thể trong chế độ phòng ban
        url = `/api/hq/statistics/franchise/product-order/department/${props.selectedFranchiseId}`
        params = {} // Xóa tham số year, month (lấy toàn bộ 1-12 tháng)
      } else {
        // Khi xem toàn bộ trong chế độ phòng ban
        url = '/api/hq/statistics/franchise/product-order/department'
      }
    } else if (props.selectedFranchiseId) {
      // Khi chọn chi nhánh cụ thể trong chế độ nhân viên
      url = `/api/hq/statistics/franchise/product-order/manager/${props.selectedFranchiseId}`
      params = { year: selectedYear.value, month: selectedMonth.value }
    } else {
      // Khi xem toàn bộ trong chế độ nhân viên
      url = '/api/hq/statistics/franchise/product-order/manager'
    }
    
    const { data } = await api.get(url, { params })
    productOrderChartData.value = data || []
  } catch (e) {
    productOrderChartData.value = []
  }
}

watch([
  () => props.sidebarTab,
  () => props.selectedFranchiseId,
  selectedMonth,
  selectedYear
], fetchOrderAmountStats, { immediate: true })

watch([
  () => props.sidebarTab,
  () => props.selectedFranchiseId,
  selectedMonth,
  selectedYear
], fetchReturnProductStats, { immediate: true })

watch([
  () => props.sidebarTab,
  () => props.selectedFranchiseId,
  selectedMonth,
  selectedYear
], fetchProductOrderStats, { immediate: true })

// Gọi fetch khi component được gắn và khi activeTabSwitch là 0
onMounted(() => {
  if (activeTabSwitch.value === 0) {
    fetchDashboardStats()
    fetchOrderAmountStats()
    fetchReturnProductStats()
    fetchProductOrderStats()
  }
})

watch(activeTabSwitch, (newTab) => {
  if (newTab === 0) {
    fetchDashboardStats()
    fetchOrderAmountStats()
    fetchReturnProductStats()
    fetchProductOrderStats()
  }
})

const updateTab = (newTabIndex) => {
    activeTabSwitch.value = newTabIndex
    const selectedTab = tabs[newTabIndex]
    emit('tab-change', selectedTab)
}

const orderDetailId = ref(null)
const order = ref(null)
const loading = ref(false)

// Trạng thái liên quan đến chi tiết trả hàng
const returnDetailId = ref(null)
const returnDetail = ref(null)
const returnLoading = ref(false)

// Trạng thái chế độ xem xét
const isEditing = ref(false)
const editRejectReason = ref('')
const editProducts = ref([])
const isReviewIncompleteModalVisible = ref(false)

async function fetchOrderDetail() {
  if (!orderDetailId.value) {
    order.value = null;
    return;
  }
  loading.value = true;
  try {
    const res = await api.get(`/api/hq/orders/${orderDetailId.value}`);
    order.value = res.data ? res.data : res;
  } catch (e) {
    order.value = null;
  } finally {
    loading.value = false;
  }
}

watch(orderDetailId, fetchOrderDetail)

function handleShowOrderDetail(orderId) {
    orderDetailId.value = orderId;
}

function handleBackToList() {
    orderDetailId.value = null;
}

function handleShowReturnDetail(returnId) {
    returnDetailId.value = returnId;
    fetchReturnDetail();
}

async function fetchReturnDetail() {
    if (!returnDetailId.value) return;
    returnLoading.value = true;
    try {
        const { data } = await api.get(`/api/hq/franchise/return/${returnDetailId.value}`);
        returnDetail.value = data;
        editRejectReason.value = data.rejectedReason || '';
        editProducts.value = (data.returnProducts || data.products || []).map(p => ({ ...p, status: p.returnStatus || '' }));
    } catch (error) {
        returnDetail.value = null;
    } finally {
        returnLoading.value = false;
    }
}

function startEdit() {
    if (!returnDetail.value) return;
    editRejectReason.value = returnDetail.value.rejectedReason || '';
    editProducts.value = (returnDetail.value.returnProducts || returnDetail.value.products || []).map(p => ({ ...p, status: p.returnStatus || '' }));
}
function handleCancelEdit() {
    isEditing.value = false;
    if (!returnDetail.value) return;
    editRejectReason.value = returnDetail.value.rejectedReason || '';
    editProducts.value = (returnDetail.value.returnProducts || returnDetail.value.products || []).map(p => ({ ...p, status: p.returnStatus || '' }));
}
async function handleReviewCompleted() {
    if (!returnDetail.value) return;
    // Kiểm tra xem tất cả nguyên vật liệu đã được chọn trạng thái chưa
    const allSelected = editProducts.value.every(p => p.status === 'APPROVED' || p.status === 'REJECTED');
    if (!allSelected) {
        isReviewIncompleteModalVisible.value = true;
        return;
    }
    try {
        const payload = {
            rejectReason: editRejectReason.value,
            statusList: editProducts.value.map(p => ({
                returnDetailId: p.returnDetailId || p.id,
                status: p.status
            })),
        };
        await api.patch(`/api/hq/return/${returnDetailId.value}/review-completed`, payload);
        isEditing.value = false;
        await fetchReturnDetail();
    } catch (e) {
        alert('Xử lý hoàn tất xem xét thất bại.');
    }
}

function handleReturnBackToList() {
    returnDetailId.value = null;
    returnDetail.value = null;
    isEditing.value = false;
}

async function fetchDashboardStats() {
  try {
    // Yêu cầu phê duyệt đang tiến hành
    const { data: inProgressData } = await api.get('/api/hq/franchise/approval/in-progress/count');
    // Yêu cầu phê duyệt đơn hàng đã hoàn tất
    const { data: approvedData } = await api.get('/api/hq/franchise/approval/approved/count');
    const thisMonth = approvedData.orderThisMonthCount ?? 0;
    const lastMonth = approvedData.orderLastMonthCount ?? 0;
    dashboardCardData.value = {
      inProgressOrder: { count: inProgressData.orderApprovalCount ?? 0, diff: 0 },
      inProgressApproval: { count: inProgressData.returnApprovalCount ?? 0, diff: 0 },
      completedOrder: { count: thisMonth, diff: thisMonth - lastMonth }
    };
  } catch (error) {
  }
}

const statsTab = ref(0) // 0: Phân tích số tiền đặt hàng, 1: Phân tích theo nguyên vật liệu
function selectStatsTab(idx) {
  statsTab.value = idx
}

// Tự động tắt xem xu hướng khi thay đổi tab/chi nhánh/tab phân tích
watch([statsTab, activeTabSwitch, () => props.selectedFranchiseId], () => {
  if (trendVisible.value) trendVisible.value = false;
});
</script>


<style scoped>
.info-container {
    flex: 1;
    display: flex;
    flex-direction: column;
    height: 100%;
    background: #f8f9fa;
    overflow: hidden;
    /* 전체 컨테이너는 overflow 숨김 */
}

.breadcrumb-container {
    flex-shrink: 0;
    /* 브레드크럼은 고정 크기 */
    padding: 15px 30px;
    background: #f8f9fa;
}

.info-content-wrapper {
    flex: 1;
    overflow-y: auto;
    /* Cho phép cuộn ở đây */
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
    /* Điều chỉnh chiều cao phù hợp với nội dung */
}

.tab-content {
    padding: 32px;
}

.content-section {
    background: #f8f9fa;
    /* padding: 24px; */
    border-radius: 8px;
    /* border: 1px solid #e9ecef; */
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


.review-action-bar {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  margin-bottom: 18px;
}
.btn.review-cancel {
  border: 1.5px solid #bdbdbd;
  background: #fff;
  color: #333;
  font-weight: 600;
  border-radius: 8px;
  padding: 6px 13px;
  font-size: 13px;
  transition: background 0.15s, color 0.15s, border 0.15s;
}
.btn.review-complete {
  border: 1.5px solid #16a34a;
  background: #fff;
  color: #16a34a;
  font-weight: 700;
  border-radius: 8px;
  padding: 6px 13px;
  font-size: 13px;
  transition: background 0.15s, color 0.15s, border 0.15s;
}
.btn.review-cancel{
  color: #000000ad;
  border-color: #00020034;
}

.btn.review-complete{
  color: #388e3c;
  border-color: #c8e6c9;
}

.stats-graph-section {
    padding: 24px;
    background: #fff;
    border-radius: 8px;
    margin-bottom: 24px;
}

.stats-graph-card {
    background: #fff;
    padding: 0;
    border-radius: 6px;
    box-shadow: 0 1px 8px 0 rgba(64, 102, 250, 0.04);
}

.stats-graph-card h3 {
    font-size: 1rem !important;
}

.trend-btn {
  background: #e6f0fa;
  color: #1a6ed8;
  border: none;
  border-radius: 16px;
  padding: 6px 18px;
  font-weight: 600;
  font-size: 13px;
  cursor: pointer;
  transition: background 0.2s;
}
.trend-btn.active {
  background: #1a6ed8;
  color: #fff;
}

.stats-tab-bar {
  display: flex;
  gap: 0;
  margin-bottom: 18px;
  background: #f6f7fa;
  border-radius: 8px;
  overflow: hidden;
  border: 1.5px solid #f0f1f4;
}
.stats-tab-btn {
  flex: 1;
  padding: 10px 0 10px 0;
  font-size: 0.9rem;
  font-weight: 500;
  color: #888;
  background: none;
  border: none;
  outline: none;
  cursor: pointer;
  transition: background 0.18s, color 0.18s;
}
.stats-tab-btn.active {
  background: #fff;
  color: #222;
  font-weight: 700;
  box-shadow: 0 2px 8px 0 rgba(64, 102, 250, 0.04);
}
.doughnut-charts-row {
  display: flex;
  flex-direction: row;
  gap: 32px;
  justify-content: space-between;
  align-items: flex-start;
  margin-top: 24px;
}
.doughnut-chart-col {
  flex: 1 1 0;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  min-height: 500px; /* Tăng chiều cao để hiển thị danh sách nguyên liệu nhiều hơn */
}
.doughnut-top-row {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 8px;
}
.doughnut-top-left {
  flex: 1;
  min-width: 0;
  text-align: left;
}
.doughnut-top-right {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  min-width: 120px;
}
.doughnut-title {
  margin: 0 0 2px 0;
  font-size: 0.98rem;
  font-weight: 700;
  text-align: left;
}
.doughnut-desc {
  color: #888;
  font-size: 13px;
  margin-bottom: 8px;
  display: block;
  text-align: left;
}
.month-dropdown {
  padding: 4px 10px;
  border-radius: 6px;
  border: 1px solid #d0d0d0;
  font-size: 13px;
}

.review-action-bar {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  margin-bottom: 18px;
}
.btn.review-cancel {
  border: 1.5px solid #bdbdbd;
  background: #fff;
  color: #333;
  font-weight: 600;
  border-radius: 8px;
  padding: 6px 13px;
  font-size: 13px;
  transition: background 0.15s, color 0.15s, border 0.15s;
}
.btn.review-complete {
  border: 1.5px solid #16a34a;
  background: #fff;
  color: #16a34a;
  font-weight: 700;
  border-radius: 8px;
  padding: 6px 13px;
  font-size: 13px;
  transition: background 0.15s, color 0.15s, border 0.15s;
}
.btn.review-cancel{
  color: #000000ad;
  border-color: #00020034;
}
.btn.review-complete{
  color: #388e3c;
  border-color: #c8e6c9;
}
</style>