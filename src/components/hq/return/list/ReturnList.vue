<template>
  <div class="return-form">
    <!-- UI tab phía trên (dùng để lọc theo trạng thái trả hàng nếu cần) -->
    <div class="return-form__tabs">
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
    <!-- Ô tìm kiếm và bộ lọc -->
    <div v-if="!showReturnRegister" class="return-form__header">
      <div class="return-form__search-group">
        <Datepicker
          v-model="searchDate"
          :format="'dd/MM/yyyy'"
          placeholder="Chọn khoảng thời gian trả hàng"
          :clearable="true"
          input-class-name="custom-datepicker-input"
          style="width: 270px"
          locale="vi"
          :enable-time-picker="false"
          auto-apply
          range
        />
        <input v-model="search" placeholder="Nhập từ khóa tìm kiếm" />
        <select v-model="filter">
          <option value="returnNo">Mã trả hàng</option>
          <option value="itemName">Tên mặt hàng</option>
        </select>
      </div>
    </div>
    <div class="return-form__table-wrapper">
      <table class="return-form__table">
        <thead>
          <tr>
            <th>STT</th>
            <th>Mã trả hàng</th>
            <th>Tên mặt hàng</th>
            <th>Trạng thái trả hàng</th>
            <th>Ngày trả hàng</th>
            <th>Tổng số tiền trả hàng</th>
            <th>Tên cửa hàng nhượng quyền</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="returns.length === 0">
            <td class="empty-message" colspan="7">Không có lịch sử trả hàng.</td>
          </tr>
          <tr v-for="(ret, idx) in returns" :key="ret.id">
            <td>{{ idx + 1 + (page-1)*pageSize }}</td>
            <td>
              <span 
                @click="handleReturnClick(ret.id)" 
                @click.stop="handleReturnClick(ret.id)" 
                class="return-link"
                :data-return-id="ret.id"
                style="cursor: pointer; color: #4066fa; text-decoration: underline;"
              >
                {{ ret.code }}
              </span>
            </td>
            <td>{{ ret.productSummary }}</td>
            <td><span :class="['return-status', returnStatusClass(ret.status)]">{{ statusText(ret.status) }}</span></td>
            <td>{{ formatDate(ret.createdAt) }}</td>
            <td>{{ ret.totalAmount.toLocaleString() }} VNĐ</td>
            <td>{{ ret.franchiseName }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <div class="return-form__pagination">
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
    <div class="return-form__total">Tổng cộng {{ totalCount }} mục</div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue';
import Datepicker from '@vuepic/vue-datepicker';
import '@vuepic/vue-datepicker/dist/main.css';
import api from '@/lib/api';

const props = defineProps({
  selectedFranchiseId: {
    type: [String, Number],
    default: null
  },
  onReturnSelect: {
    type: Function,
    default: null
  }
});

// Định nghĩa sự kiện
const emit = defineEmits(['select-return']);

const search = ref('');
const filter = ref('itemName');
const page = ref(1);
const pageSize = 10;
const totalPages = ref(1);
const totalCount = ref(0);
const loading = ref(false);
const returns = ref([]);
const searchDate = ref(null);

const tabs = [
  { label: 'Tất cả', value: 'all' },
  { label: 'Danh sách trả hàng chờ phê duyệt', value: 'pending' },
  { label: 'Danh sách trả hàng đang xử lý', value: 'progress' },
  { label: 'Danh sách trả hàng đã hoàn tất', value: 'complete' }
];
const activeTab = ref(0);

const paginationPages = computed(() => {
  const C = page.value;
  const T = totalPages.value;
  if (T < 1) return [];
  if (T <= 7) {
    return Array.from({ length: T }, (_, i) => i + 1);
  }
  if (C < 5) {
    return [1, 2, 3, 4, 5, '...', T];
  }
  if (C > T - 4) {
    return [1, '...', T - 4, T - 3, T - 2, T - 1, T];
  }
  return [1, '...', C - 1, C, C + 1, '...', T];
});

function selectTab(idx) {
  activeTab.value = idx;
  page.value = 1;
  fetchReturns();
}

function statusText(status) {
  switch(status) {
    case 'WAITING_FOR_RECEIPT': return 'Chờ tiếp nhận';
    case 'REJECTED': return 'Từ chối';
    case 'REVIEW_COMPLETED': return 'Hoàn tất xem xét';
    case 'APPROVED': return 'Hoàn tất phê duyệt';
    case 'PICKING_UP': return 'Đang thu hồi';
    case 'PICKED_UP': return 'Hoàn tất thu hồi';
    case 'COMPLETED': return 'Hoàn tất trả hàng';
    default: return status;
  }
}

function returnStatusClass(status) {
  switch(status) {
    case 'WAITING_FOR_RECEIPT': return 'status-waiting';
    case 'REJECTED': return 'status-reject';
    case 'REVIEW_COMPLETED': return 'status-reviewed';
    case 'APPROVED': return 'status-approved';
    case 'PICKING_UP': return 'status-pickingup';
    case 'PICKED_UP': return 'status-pickedup';
    case 'COMPLETED': return 'status-completed';
    default: return '';
  }
}

// Hàm xử lý click trả hàng - truyền sự kiện lên component cha
function handleReturnClick(returnId) {
  console.log('=== Gỡ lỗi click trả hàng ===');
  console.log('ID trả hàng được click:', returnId);
  console.log('Dữ liệu returns hiện tại:', returns.value);
  console.log('Hàm emit:', emit);
  console.log('props.onReturnSelect:', props.onReturnSelect);
  
  try {
    emit('select-return', returnId);
    console.log('Sự kiện selectReturn được kích hoạt thành công');
  } catch (error) {
    console.error('Kích hoạt sự kiện thất bại:', error);
  }
}

function formatDate(dateStr) {
  if (!dateStr) return '-';
  const date = new Date(dateStr);
  if (isNaN(date)) return '-';
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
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

    // Bộ lọc ngày
    if (searchDate.value && searchDate.value.length === 2) {
      const [start, end] = searchDate.value;
      if (start) params.append('startDate', start.toISOString().slice(0, 10));
      if (end) params.append('endDate', end.toISOString().slice(0, 10));
    }

    // Bộ lọc tìm kiếm
    if (search.value) {
      if (filter.value === 'returnNo') {
        params.append('code', search.value);
      } else if (filter.value === 'itemName') {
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

    const { data } = await api.get('/api/hq/franchise/return', { params });
    returns.value = data.list;
    totalPages.value = data.totalPages;
    totalCount.value = data.totalCount;
  } catch (error) {
    console.error('Lỗi khi tải danh sách trả hàng:', error);
  } finally {
    loading.value = false;
  }
}

watch([search, filter, searchDate], () => {
  page.value = 1;
  fetchReturns();
});

watch(page, fetchReturns);

watch(() => props.selectedFranchiseId, (newValue, oldValue) => {
  if (newValue !== oldValue) {
    page.value = 1;
    fetchReturns();
  }
});

onMounted(fetchReturns);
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
  width: auto;
}

.return-form__table-wrapper {
  margin-bottom: 10px;
}
.return-form__table {
  border: 1px solid #eef0f4;
  border-radius: 10px;
  overflow: hidden;
  margin-bottom: 10px;
  width: 100%;
  border-collapse: collapse;
  background: #fff;
}
.return-form__table th, .return-form__table td {
  text-align: center;
  vertical-align: middle;
  padding: 12px 16px;
  height: 44px;
  font-size: 14px;
  white-space: nowrap;
  border-bottom: 1px solid #eef0f4;
}
.return-form__table th {
  background: #f8f9fa;
  color: #495057;
  font-size: 14px;
  font-weight: 600;
  height: 40px;
  border-bottom: 1px solid #eef0f4;
}
.return-form__table tbody tr:hover {
  background: #f8f9fa;
}
.return-form__table tr:last-child td {
  border-bottom: none;
}
.return-link {
  color: #4066fa;
  text-decoration: underline;
  cursor: pointer;
  transition: color 0.2s;
  font-size: 15.2px;
}
.return-link:hover {
  color: #2d4dd1;
}
.return-status {
  display: inline-block;
  padding: 3px 12px;
  border-radius: 16px;
  font-size: 12px;
  font-weight: 500;
  
}
.status-waiting {
  background: #fffcc4;
  color: #d97706;
}
.status-reject {
  color: #ff2222;
  background: #ffebeb;
}
.status-reviewed {
  color: #179a2b;
  background: #e6ffe6;
}
.status-approved {
  background: #e0f0ff;
  color: #2563eb;
}
.status-pickingup {
  background: #e0f7fa;
  color: #00796b;
}
.status-pickedup {
  background: #fff3e0;
  color: #ef6c00;
}
.status-completed {
  background: #e6ffe6;
  color: #179a2b;
}
.return-form__pagination {
  display: flex;
  gap: 5px;
  align-items: center;
  justify-content: center;
  margin: 10px 0;
}
.return-form__pagination .page-btn {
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
  padding: 0;
}
.return-form__pagination .page-btn.active {
  border: 2px solid #6c47ff;
  color: #6c47ff;
  font-weight: 700;
  background: #f8f6ff;
}
.return-form__pagination .page-btn.ellipsis {
  cursor: default;
  color: #bdbdbd;
  border: none;
  background: transparent;
  pointer-events: none;
}
.return-form__pagination .page-arrow {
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
  padding: 0;
}
.return-form__pagination .page-arrow:disabled {
  background: #e2e4ea;
  color: #bdbdbd;
  cursor: not-allowed;
}
.return-form__total {
  text-align: right;
  color: #888;
  margin-top: 8px;
  font-size: 0.92rem;
}
.return-form__table tbody td {
  border-bottom: 1px solid #f2f2f2;
}
.return-form__table tbody tr:last-child td {
  border-bottom: none;
}
:deep(.dp__input) {
  font-size: 0.8rem !important;  /* 원하는 크기로 */
  height: 33px !important;
  padding: 0 4px !important;
  width: 270px !important;
  min-width: 0 !important;
  max-width: 270px !important;
  border-radius: 6px !important;
  border: 1px solid #e9ecef !important;
  text-align: center !important;
  }
.empty-message {
  text-align: center;
  color: #6c757d;
  font-style: italic;
  padding: 40px;
  font-size: 14px;
}
</style>