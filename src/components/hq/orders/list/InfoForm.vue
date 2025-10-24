<template>
    <div class="order-form">
      <!-- Giao diện tab phía trên -->
      <div class="order-form__tabs">
        <div
          v-for="(tab, idx) in tabs"
          :key="tab.value"
          :class="['order-form__tab', { active: activeTab === idx }]"
          @click="selectTab(idx)"
        >
          {{ tab.label }}
          <div v-if="activeTab === idx" class="order-form__tab-indicator"></div>
        </div>
      </div>
      <!-- Thanh tìm kiếm và bộ lọc -->
      <div class="order-form__header">
        <div class="order-form__search-group">
          <Datepicker
            v-model="searchDate"
            :format="'yyyy-MM-dd'"
            placeholder="Ngày đặt hàng"
            :clearable="true"
            input-class-name="custom-datepicker-input"
            style="width: 150px"
            locale="vi"
            :enable-time-picker="false"
            auto-apply
          />
          <input v-model="search" placeholder="Nhập từ khóa tìm kiếm" />
          <select v-model="filter">
            <option value="itemName">Tên sản phẩm</option>
            <option value="status">Trạng thái đơn hàng</option>
            <option value="orderNo">Mã đơn hàng</option>
          </select>
        </div>
      </div>
      <div class="order-form__table-wrapper">
        <table class="order-form__table">
          <thead>
            <tr>
              <th>Số thứ tự</th>
              <th>Mã đơn hàng</th>
              <th>Tên sản phẩm</th>
              <th>Trạng thái đơn hàng</th>
              <th>Ngày đặt hàng</th>
              <th>Tổng giá trị đơn hàng</th>
              <th>Tên chi nhánh</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(order, idx) in pagedOrders" :key="order.orderId">
              <td>{{ idx + 1 + (page-1)*pageSize }}</td>
              <td>
                <router-link :to="`/orders/${order.orderId}`" class="order-link">
                  {{ order.orderCode }}
                </router-link>
              </td>
              <td>{{ order.productSummary }}</td>
              <td><span :class="['order-status', orderStatusClass(order.status)]">{{ statusText(order.status) }}</span></td>
              <td>{{ order.createdAt.slice(0, 10) }}</td>
              <td>{{ order.totalAmount.toLocaleString() }}đ</td>
              <td>{{ order.franchiseName }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="order-form__pagination">
        <button class="page-arrow" :disabled="page === 1" @click="page--">&lt;</button>
        <span
          v-for="p in paginationPages"
          :key="p"
          :class="['page-btn', {active: p === page, ellipsis: p === '...'}]"
          @click="typeof p === 'number' && (page = p)"
        >
          {{ p }}
        </span>
        <button class="page-arrow" :disabled="page === totalPages" @click="page++">&gt;</button>
      </div>
      <div class="order-form__total">Tổng cộng {{ filteredOrders.length }} mục</div>
    </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import { RouterLink } from 'vue-router';
import Datepicker from '@vuepic/vue-datepicker';
import '@vuepic/vue-datepicker/dist/main.css';

const props = defineProps({
  orders: Array
});
const search = ref('');
const searchDate = ref('');
const filter = ref('itemName');
const page = ref(1);
const pageSize = 10;

// Tab liên quan
const tabs = [
  { label: 'Tất cả', value: 'all' },
  { label: 'Danh sách đơn hàng đang chờ phê duyệt', value: 'pending' },
  { label: 'Danh sách đơn hàng đang xử lý', value: 'progress' },
  { label: 'Danh sách đơn hàng đã hoàn tất', value: 'complete' },
];
const activeTab = ref(0);

function selectTab(idx) {
  activeTab.value = idx;
  page.value = 1;
}

function statusText(status) {
  switch(status) {
    case 'REJECTED': return 'Từ chối';
    case 'REVIEWING': return 'Đang xem xét';
    case 'REVIEW_COMPLETED': return 'Hoàn tất xem xét';
    case 'APPROVED': return 'Phê duyệt hoàn tất';
    case 'DELIVERING': return 'Đang giao hàng';
    case 'DELIVERED': return 'Hoàn tất giao hàng';
    default: return status;
  }
}

function tabStatusFilter(order) {
  if (activeTab.value === 1) {
    return order.status === 'REVIEWING';
  } else if (activeTab.value === 2) {
    return order.status === 'REVIEW_COMPLETED' || order.status === 'DELIVERING';
  } else if (activeTab.value === 3) {
    return order.status === 'DELIVERED' || order.status === 'REJECTED';
  }
  return true; // Tất cả
}

const filteredOrders = computed(() => {
  let result = props.orders || [];
  // Lọc theo ngày
  if (searchDate.value) {
    const dateStr = typeof searchDate.value === 'string'
      ? searchDate.value
      : searchDate.value?.toISOString().slice(0, 10);
    result = result.filter(order => order.createdAt.slice(0, 10) === dateStr);
  }
  // Lọc theo tab
  result = result.filter(tabStatusFilter);
  // Lọc theo tìm kiếm
  if (search.value) {
    result = result.filter(order => {
      if (filter.value === 'orderNo') return order.orderCode.includes(search.value);
      if (filter.value === 'itemName') return order.productSummary.includes(search.value);
      if (filter.value === 'status') return statusText(order.status).includes(search.value);
      return true;
    });
  }
  return result;
});
const pagedOrders = computed(() => filteredOrders.value.slice((page.value-1)*pageSize, page.value*pageSize));

function orderStatusClass(status) {
  switch(status) {
    case 'REJECTED': return 'status-reject';
    case 'REVIEWING': return 'status-reviewing';
    case 'REVIEW_COMPLETED': return 'status-reviewed';
    case 'APPROVED': return 'status-approved';
    case 'DELIVERING': return 'status-delivering';
    case 'DELIVERED': return 'status-delivered';
    default: return '';
  }
}

const totalPages = computed(() => Math.ceil(filteredOrders.value.length / pageSize));

const paginationPages = computed(() => {
  const pages = [];
  if (totalPages.value <= 7) {
    for (let i = 1; i <= totalPages.value; i++) pages.push(i);
  } else {
    if (page.value <= 4) {
      pages.push(1, 2, 3, 4, 5, '...', totalPages.value);
    } else if (page.value >= totalPages.value - 3) {
      pages.push(1, '...', totalPages.value - 4, totalPages.value - 3, totalPages.value - 2, totalPages.value - 1, totalPages.value);
    } else {
      pages.push(1, '...', page.value - 1, page.value, page.value + 1, '...', totalPages.value);
    }
  }
  return pages;
});

watch([search, searchDate, filter, activeTab], () => {
  page.value = 1;
});

</script>
  
  <style scoped>
  .order-form {
    background: #fff;
    border-radius: 0 0 16px 16px;
    box-shadow: 0 2px 8px 0 rgba(64, 102, 250, 0.03);
    padding: 32px;
  }
  .order-form__tabs {
    display: flex;
    gap: 57px;
    border-bottom: 1.5px solid #e9ecef;
    margin-top: -15px;
    margin-bottom: 15px;
    padding-left: 15px;
  }
  .order-form__tab {
    position: relative;
    font-size: 1.05rem;
    color: #888;
    font-weight: 500;
    padding: 8px 0 12px 0;
    cursor: pointer;
    transition: color 0.2s;
  }
  .order-form__tab.active {
    color: #4066fa;
    font-weight: 700;
  }
  .order-form__tab-indicator {
    position: absolute;
    left: 0;
    bottom: -2px;
    width: 100%;
    height: 3px;
    background: #4066fa;
    border-radius: 2px 2px 0 0;
  }
  .order-form__header {
    display: flex;
    justify-content: flex-end;
    margin-bottom: 16px;
  }
  .order-form__search-group {
    display: flex;
    gap: 8px;
    align-items: center;
  }
  .order-form__search-group input {
    height: 36px;
    border: 1px solid #e9ecef;
    border-radius: 8px;
    padding: 0 14px;
    font-size: 1rem;
    width: 220px;
  }
  .order-form__search-group select {
    height: 36px;
    border: 1px solid #e9ecef;
    border-radius: 8px;
    padding: 0 12px;
    font-size: 1rem;
    background: #fff;
  }
  .order-form__search-group button {
    height: 36px;
    background: #4066fa;
    color: #fff;
    border: none;
    border-radius: 8px;
    padding: 0 22px;
    font-size: 1rem;
    font-weight: 500;
    cursor: pointer;
    transition: background 0.2s;
  }
  .order-form__search-group button:hover {
    background: #2746b6;
  }
  .order-form__table-wrapper {
    overflow-x: auto;
  }
  .order-form__table {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 16px;
  }
  .order-form__table th, .order-form__table td {
    border: 1px solid #e9ecef;
    padding: 12px 8px;
    text-align: center;
    font-size: 1rem;
  }
  .order-form__table th {
    background: #f4f6fb;
    font-weight: bold;
  }
  .order-link {
    color: #4066fa;
    text-decoration: underline;
    cursor: pointer;
  }
  .order-status {
    display: inline-block;
    min-width: 80px;
    text-align: center;
    padding: 4px 10px;
    border-radius: 24px;
    font-size: 0.9rem;
    font-weight: 700;
    margin: 4px 0;
    background: #fff;
    letter-spacing: 1px;
    box-sizing: border-box;
    border: none;
  }
  .status-reject {
    color: #ff2222;
    background: #ffebeb;
  }
  .status-reviewing {
    background: #f3e8ff;
    color: #9333ea;
  }
  .status-reviewed {
    color: #179a2b;
    background: #e6ffe6;
  }
  .status-approved {
    background: #e6f9ed;
    color: #16a34a;
  }
  .status-delivering,
  .status-delivered {
    background: #e0f0ff;
    color: #2563eb;
  }
  .order-form__pagination {
    display: flex;
    gap: 8px;
    align-items: center;
    justify-content: center;
    margin: 16px 0;
  }
  .page-btn {
    min-width: 40px;
    height: 40px;
    border-radius: 8px;
    border: 1.5px solid #e2e4ea;
    background: #fff;
    color: #222;
    font-size: 1.1rem;
    font-weight: 500;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: border 0.2s, color 0.2s;
    user-select: none;
  }
  .page-btn.active {
    border: 2px solid #6c47ff;
    color: #6c47ff;
    font-weight: 700;
    background: #f8f6ff;
  }
  .page-btn.ellipsis {
    cursor: default;
    color: #bdbdbd;
    border: none;
    background: transparent;
    pointer-events: none;
  }
  .page-arrow {
    min-width: 40px;
    height: 40px;
    border-radius: 8px;
    border: 1.5px solid #e2e4ea;
    background: #f5f6fa;
    color: #bdbdbd;
    font-size: 1.3rem;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: background 0.2s, color 0.2s;
  }
  .page-arrow:disabled {
    background: #e2e4ea;
    color: #bdbdbd;
    cursor: not-allowed;
  }
  .order-form__total {
    text-align: right;
    color: #888;
    margin-top: 8px;
    font-size: 0.98rem;
  }
  .custom-datepicker-input {
    height: 36px;
    border: 1px solid #e9ecef;
    border-radius: 8px;
    padding: 0 14px;
    font-size: 1rem;
    width: 130px;
  }
  </style> 