<template>
  <div class="return-form">
    <!-- Tab UI phía trên -->
    <div class="return-form__tabs" v-if="!showReturnRegister">
      <div
        v-for="(tab, idx) in tabs"
        :key="tab.value"
        :class="['return-form__tab', { active: activeTab === idx }]"
        @click="selectTab(idx)"
      >
        {{ tab.label }}
        <div v-if="activeTab === idx" class="return-form__tab-indicator"></div>
      </div>
    </div>
    
    <!-- Thanh tìm kiếm và bộ lọc -->
    <div v-if="!showReturnRegister" class="return-form__header">
      <div class="return-form__search-group">
        <Datepicker
          v-model="searchDate"
          :format="'yyyy-MM-dd'"
          placeholder="Chọn khoảng thời gian trả hàng"
          :clearable="true"
          input-class-name="custom-datepicker-input"
          style="width: 270px"
          locale="ko"
          :enable-time-picker="false"
          auto-apply
          range
        />
        <input v-model="search" placeholder="Nhập từ khóa tìm kiếm" />
        <select v-model="filter">
          <option value="product">Tên mặt hàng</option>
          <option value="code">Mã đơn trả</option>
        </select>
      </div>
      <ReturnRegisterButton @click="showReturnRegister = true" />
    </div>

    <!-- Component đăng ký trả hàng -->
    <ReturnRegister 
      v-if="showReturnRegister" 
      @back-to-list="handleBackToList" 
    />

    <!-- Bảng danh sách trả hàng -->
    <table v-else class="return-table">
      <thead>
        <tr>
          <th class="col-no">No.</th>
          <th class="col-code">Mã đơn trả</th>
          <th class="col-name">Tên mặt hàng</th>
          <th class="col-status">Trạng thái</th>
          <th class="col-date">Ngày trả</th>
          <th class="col-amount">Tổng số tiền</th>
          <th class="col-franchise">Tên cửa hàng</th>
        </tr>
      </thead>
      <tbody>
        <tr v-if="returns.length === 0">
          <td class="empty-message" colspan="7">Không có đơn trả hàng.</td>
        </tr>
        <tr v-for="(returnItem, idx) in returns" :key="returnItem.id">
          <td class="col-no">{{ idx + 1 + (page-1)*pageSize }}</td>
          <td class="col-code">
            <a href="#" class="return-link" @click.prevent="showReturnDetail(returnItem.id)">
              {{ returnItem.code }}
            </a>
          </td>
          <td class="col-name">{{ formatproductSummary(returnItem.productSummary) }}</td>
          <td class="col-status">
            <span :class="['return-status', returnStatusClass(returnItem.status)]">
              {{ statusText(returnItem.status) }}
            </span>
          </td>
          <td class="col-date">{{ returnItem.createdAt.slice(0, 10) }}</td>
          <td class="col-amount">{{ returnItem.totalAmount.toLocaleString() }}đ</td>
          <td class="col-franchise">{{ returnItem.franchiseName }}</td>
        </tr>
      </tbody>
    </table>

    <div v-if="!showReturnRegister" class="return-form__pagination">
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
    <div v-if="!showReturnRegister" class="return-form__total">Tổng {{ totalCount }} mục</div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue';
import Datepicker from '@vuepic/vue-datepicker';
import '@vuepic/vue-datepicker/dist/main.css';
import api from '@/lib/api';
import ReturnRegisterButton from './ReturnRegisterButton.vue';
import ReturnRegister from './ReturnRegister.vue';

const props = defineProps({
  franchiseId: [String, Number],
  selectedFranchiseId: [String, Number],
});

const emit = defineEmits(['show-return-detail']);

const returns = ref([]);
const search = ref('');
const searchDate = ref(null);
const filter = ref('product');
const page = ref(1);
const pageSize = 10;
const totalPages = ref(1);
const totalCount = ref(0);
const loading = ref(false);
const showReturnRegister = ref(false);

const tabs = [
  { label: 'Tất cả', value: 'all' },
  { label: 'Đơn trả đang chờ duyệt', value: 'pending' },
  { label: 'Đơn trả đang xử lý', value: 'progress' },
  { label: 'Đơn trả đã hoàn thành', value: 'complete' },
];
const activeTab = ref(0);

function selectTab(idx) {
  activeTab.value = idx;
  page.value = 1;
  fetchReturns();
}

// Hàm được gọi khi quay lại danh sách sau khi đăng ký trả hàng
function handleBackToList() {
  showReturnRegister.value = false;
  // Làm mới danh sách trả hàng
  fetchReturns();
}

function statusText(status) {
  switch (status) {
    case 'WAITING_FOR_RECEIPT': return 'Đang chờ tiếp nhận';
    case 'RECEIPT_CANCELED': return 'Đã hủy tiếp nhận';
    case 'REJECTED': return 'Từ chối';
    case 'REVIEWING': return 'Đang xem xét';
    case 'REVIEW_COMPLETED': return 'Đã xem xét';
    case 'APPROVED': return 'Đã phê duyệt';
    case 'PICKING_UP': return 'Đang thu hồi';
    case 'PICKED_UP': return 'Đã thu hồi';
    case 'COMPLETED': return 'Hoàn tất trả hàng';
    default: return status;
  }
}

function returnStatusClass(status) {
  switch (status) {
    case 'WAITING_FOR_RECEIPT': return 'status-waiting';
    case 'RECEIPT_CANCELED': return 'status-canceled';
    case 'REJECTED': return 'status-reject';
    case 'REVIEWING': return 'status-reviewing';
    case 'REVIEW_COMPLETED': return 'status-reviewed';
    case 'APPROVED': return 'status-approved';
    case 'PICKING_UP': return 'status-picking';
    case 'PICKED_UP': return 'status-picked';
    case 'COMPLETED': return 'status-completed';
    default: return '';
  }
}

// Hàm định dạng ngày tháng
function formatDateToYYYYMMDD(date) {
  const year = date.getFullYear();
  const month = (`0${date.getMonth() + 1}`).slice(-2);
  const day = (`0${date.getDate()}`).slice(-2);
  return `${year}-${month}-${day}`;
}

async function fetchReturns() {
  loading.value = true;
  try {
    const params = new URLSearchParams();
    params.append('page', page.value);
    params.append('size', pageSize);
    if (props.selectedFranchiseId) {
      params.append('franchiseId', props.selectedFranchiseId);
    }

    // Bộ lọc theo ngày
    if (searchDate.value && searchDate.value.length === 2) {
      const [start, end] = searchDate.value;
      if (start) params.append('startDate', formatDateToYYYYMMDD(start));
      if (end) params.append('endDate', formatDateToYYYYMMDD(end));
    }

    // Bộ lọc từ khóa
    if (search.value) {
      if (filter.value === 'code') {
        params.append('code', search.value);
      } else if (filter.value === 'product') {
        params.append('product', search.value);
      }
    }

    // Bộ lọc trạng thái (tab)
    const tab = tabs[activeTab.value].value;
    const statusMap = {
      pending: ['WAITING_FOR_RECEIPT'],
      progress: ['REVIEW_COMPLETED', 'APPROVED', 'PICKING_UP', 'PICKED_UP'],
      complete: ['COMPLETED', 'REJECTED'],
    };
    if (statusMap[tab]) {
      statusMap[tab].forEach(s => params.append('statusList', s));
    }

    const { data } = await api.get('/api/franchise/return', { params });
    
    returns.value = data.list || [];
    totalPages.value = data.totalPages || 1;
    totalCount.value = data.totalCount || 0;
  } catch (error) {
    console.error('Error fetching returns:', error);
    returns.value = [];
    totalPages.value = 1;
    totalCount.value = 0;
  } finally {
    loading.value = false;
  }
}

watch([search, searchDate, filter], () => {
  page.value = 1;
  fetchReturns();
});

watch(page, fetchReturns);
onMounted(fetchReturns);

const showReturnDetail = (returnId) => {
  emit('show-return-detail', returnId);
}

// Tính toán số trang cho phân trang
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

const formatproductSummary = (text) => {
  const match = text.match(/^(.+?) và 0 mục khác$/);
  if (match) {
    return match[1]; // Chỉ trả về tên sản phẩm đầu tiên
  }
  return text; // Các trường hợp khác trả về nguyên bản
}
</script>

<style scoped>
.return-form {
  background: #fff;
  border-radius: 0 0 16px 16px;
  box-shadow: 0 2px 8px 0 rgba(64, 102, 250, 0.03);
  padding: 32px;
}
.return-form__tabs {
  display: flex;
  gap: 50px;
  border-bottom: 1.5px solid #e9ecef;
  margin-top: -30px;
  margin-bottom: 10px;
  padding-left: 10px;
}
.return-form__tab {
  position: relative;
  font-size: 0.9rem;
  color: #888;
  font-weight: 500;
  padding: 4px 0 7px 0;
  cursor: pointer;
  transition: color 0.2s;
}
.return-form__tab.active {
  color: #4066fa;
  font-weight: 700;
}
.return-form__tab-indicator {
  position: absolute;
  left: 0;
  bottom: -2px;
  width: 100%;
  height: 2px;
  background: #4066fa;
  border-radius: 2px 2px 0 0;
}
.return-form__header {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  margin-bottom: 10px;
  gap: 10px;
}
.return-form__search-group {
  display: flex;
  gap: 5px;
  align-items: center;
}
.return-form__search-group input {
  height: 35px;
  border: 1px solid #e9ecef;
  border-radius: 6px;
  padding: 12px 8px;
  font-size: 0.8rem;
  width: 180px;
}
.return-form__search-group select {
  height: 35px;
  border: 1px solid #e9ecef;
  border-radius: 6px;
  padding: 0 7px;
  font-size: 0.8rem;
  background: #fff;
}
.return-table {
  border: 1px solid #eef0f4;
  border-radius: 10px;
  overflow: hidden;
  margin-bottom: 10px;
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  background: #fff;
}
.return-table th, .return-table td {
  text-align: center;
  vertical-align: middle;
  padding: 0 8px;
  height: 48px;
  font-size: 14px;
  white-space: nowrap;
  border-bottom: 1px solid #eef0f4;
}
.return-table th {
  background: #f8f9fa;
  color: #495057;
  font-size: 13px;
  font-weight: 500;
  height: 40px;
  border-bottom: 1px solid #eef0f4;
}
.return-table tr:last-child td {
  border-bottom: none;
}
  .col-no        { flex-basis: 7%; }
  .col-code      { flex-basis: 20%; color: #222; overflow: visible; text-overflow: unset; white-space: nowrap; }
  .col-name      { flex-basis: 18%; text-align: center; font-weight: 500; }
  .col-status    { flex-basis: 15%; }
  .col-date      { flex-basis: 10%; }
  .col-amount    { flex-basis: 15%; text-align: right; font-weight: 500; }
  .col-franchise { flex-basis: 15%; }
.empty-message {
  text-align: center;
  color: #6c757d;
  font-style: italic;
  padding: 40px 0;
  background: #fff;
}
.return-link {
  color: #4066fa;
  text-decoration: underline;
  cursor: pointer;
  font-size: 0.95rem;
}
.return-status {
  display: inline-block;
  padding: 3px 12px;
  border-radius: 16px;
  font-size: 12px;
  font-weight: 500;
}
.status-reject {
  color: #ff2222;
  background: #ffebeb;
}
.status-waiting {
  background: #fffcc4;
  color: #d97706;
}
.status-canceled {
  background: #ededed;
  color: #6b7280;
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
.status-picking,
.status-picked {
  background: #fff3e0;
  color: #ef6c00;
}
.status-completed {
  background: #e0f0ff;
  color: #2563eb;
}
.return-form__pagination {
  display: flex;
  gap: 5px;
  align-items: center;
  justify-content: center;
  margin: 10px 0;
}
.page-btn {
  min-width: 28px;
  height: 28px;
  border-radius: 6px;
  border: 1px solid #e2e4ea;
  background: #fff;
  color: #222;
  font-size: 0.95rem;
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
  min-width: 28px;
  height: 28px;
  border-radius: 6px;
  border: 1px solid #e2e4ea;
  background: #f5f6fa;
  color: #bdbdbd;
  font-size: 1.05rem;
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
.return-form__total {
  text-align: right;
  color: #888;
  margin-top: 4px;
  font-size: 0.92rem;
}
.custom-datepicker-input {
  height: 22px !important;
  font-size: 0.8rem !important;
  padding: 0 5px !important;
  width: 90px !important;
  border-radius: 5px !important;
  text-align: right !important;
}
.custom-datepicker-input:focus {
  outline: none !important;
  box-shadow: none !important;
}

:deep(.dp__input) {
  font-size: 0.8rem !important;  /* Kích thước mong muốn */
  height: 33px !important;
  padding: 0 4px !important;
  width: 270px !important;
  min-width: 0 !important;
  max-width: 270px !important;
  border-radius: 6px !important;
  border: 1px solid #e9ecef !important;
  text-align: center !important;
}


</style>