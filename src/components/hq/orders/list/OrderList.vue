<template>
    <div class="order-form">
      <!-- Giao diện tab trên cùng -->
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
            placeholder="Chọn khoảng thời gian đặt hàng"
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
            <option value="itemName">Tên sản phẩm</option>
            <option value="orderNo">Mã đơn hàng</option>
          </select>
        </div>
        <button class="deadline-btn" @click="showDeadlineModal = true">
          🕙 Quản lý thời gian kết thúc đơn hàng
        </button>
      </div>
      <OrderDeadlineModal 
        v-model="showDeadlineModal" 
        :current-deadline="currentDeadline"
        @register="handleRegisterDeadline"
        @delete="handleDeleteDeadline"
      />

      <!-- Bảng danh sách đơn hàng -->
      <div class="order-table">
        <div class="order-table-header">
          <div class="col col-no">STT</div>
          <div class="col col-code">Mã đơn hàng</div>
          <div class="col col-name">Tên sản phẩm</div>
          <div class="col col-status">Trạng thái đơn hàng</div>
          <div class="col col-date">Ngày đặt hàng</div>
          <div class="col col-amount">Tổng số tiền</div>
          <div class="col col-franchise">Tên cửa hàng</div>
        </div>
        <div class="order-table-body">
          <div v-if="orders.length === 0" class="empty-message">Không có lịch sử đơn hàng.</div>
          <div v-for="(order, idx) in orders" :key="order.orderId" class="order-row">
            <div class="col col-no">{{ idx + 1 + (page-1)*pageSize }}</div>
            <div class="col col-code">
              <a href="#" class="order-link" @click.prevent="emit('show-order-detail', order.orderId)">
                {{ order.orderCode }}
              </a>
            </div>
            <div class="col col-name">{{ order.productSummary }}</div>
            <div class="col col-status"><span :class="['order-status', orderStatusClass(order.status)]">{{ statusText(order.status) }}</span></div>
            <div class="col col-date">{{ order.createdAt.slice(0, 10) }}</div>
            <div class="col col-amount">{{ order.totalAmount.toLocaleString() }} VNĐ</div>
            <div class="col col-franchise">{{ order.franchiseName }}</div>
          </div>
        </div>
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
      <div class="order-form__total">Tổng cộng {{ totalCount }} mục</div>
    </div>
</template>

<script setup>
    import { ref, computed, watch, onMounted } from 'vue';
    import { RouterLink } from 'vue-router';
    import Datepicker from '@vuepic/vue-datepicker';
    import '@vuepic/vue-datepicker/dist/main.css';
    import api from '@/lib/api';
    import OrderDeadlineModal from '@/components/hq/orders/OrderDeadlineModal.vue'

    const emit = defineEmits(['show-register-view', 'franchise-deselect', 'show-order-detail']);

    const props = defineProps({
      selectedFranchiseId: [String, Number]
    });

    const orders = ref([]);
    const search = ref('');
    const searchDate = ref(null);
    const filter = ref('itemName');
    const page = ref(1);
    const pageSize = 10;
    const totalPages = ref(1);
    const totalCount = ref(0);
    const loading = ref(false);
    const showDeadlineModal = ref(false);
    const currentDeadline = ref('');

    function handleRegisterDeadline(newDeadline) {
      // Xử lý logic đăng ký thời gian kết thúc
      console.log('Đăng ký thời gian kết thúc:', newDeadline);
      showDeadlineModal.value = false;
    }

    function handleDeleteDeadline() {
      // Xử lý logic xóa thời gian kết thúc
      console.log('Xóa thời gian kết thúc');
      showDeadlineModal.value = false;
    }

    const tabs = [
      { label: 'Tất cả', value: 'all' },
      { label: 'Danh sách đơn hàng chờ duyệt', value: 'pending' },
      { label: 'Danh sách đơn hàng đang xử lý', value: 'progress' },
      { label: 'Danh sách đơn hàng đã hoàn thành', value: 'complete' },
    ];
    const activeTab = ref(0);

    function selectTab(idx) {
      activeTab.value = idx;
      page.value = 1;
      fetchOrders();
    }

    function statusText(status) {
      switch (status) {
        case 'WAITING_FOR_RECEIPT': return 'Chờ tiếp nhận';
        case 'RECEIPT_CANCELED': return 'Hủy tiếp nhận';
        case 'REJECTED': return 'Bị từ chối';
        case 'REVIEWING': return 'Đang xem xét';
        case 'REVIEW_COMPLETED': return 'Hoàn tất xem xét';
        case 'APPROVED': return 'Đã phê duyệt';
        case 'DELIVERING': return 'Đang giao hàng';
        case 'DELIVERED': return 'Đã giao hàng';
        default: return status;
      }
    }

    function orderStatusClass(status) {
      switch (status) {
        case 'WAITING_FOR_RECEIPT': return 'status-waiting';
        case 'RECEIPT_CANCELED': return 'status-canceled';
        case 'REJECTED': return 'status-reject';
        case 'REVIEWING': return 'status-reviewing';
        case 'REVIEW_COMPLETED': return 'status-reviewed';
        case 'APPROVED': return 'status-approved';
        case 'DELIVERING': return 'status-delivering';
        case 'DELIVERED': return 'status-delivered';
        default: return '';
      }
    }

    // ✅ Tiện ích định dạng ngày (ngăn chặn lệch múi giờ UTC)
    function formatDateToYYYYMMDD(date) {
      const year = date.getFullYear();
      const month = (`0${date.getMonth() + 1}`).slice(-2);
      const day = (`0${date.getDate()}`).slice(-2);
      return `${year}-${month}-${day}`;
    }

    async function fetchOrders() {
      loading.value = true;
      try {
        const params = new URLSearchParams();
        params.append('page', page.value);
        params.append('size', pageSize);
        if (props.selectedFranchiseId) {
          params.append('franchiseId', props.selectedFranchiseId)
        }
        
        // ✅ Bộ lọc ngày theo giờ địa phương
        if (Array.isArray(searchDate.value) && searchDate.value.length === 2) {
          const [start, end] = searchDate.value.map(d => new Date(d));
          if (!isNaN(start.getTime()) && !isNaN(end.getTime())) {
            params.append('startDate', formatDateToYYYYMMDD(start));
            params.append('endDate', formatDateToYYYYMMDD(end));
          }
        }

        // Bộ lọc tìm kiếm (tên sản phẩm, mã đơn hàng)
        if (search.value) {
          if (filter.value === 'orderNo') {
            params.append('code', search.value);
          } else if (filter.value === 'itemName') {
            params.append('product', search.value);
          }
        }

        // Bộ lọc trạng thái (tab)
        const tab = tabs[activeTab.value].value;
        const statusMap = {
          pending: ['WAITING_FOR_RECEIPT','REVIEWING'],
          progress: ['REVIEW_COMPLETED', 'APPROVED', 'DELIVERING'],
          complete: ['DELIVERED', 'REJECTED', 'RECEIPT_CANCELED'],
        };
        if (statusMap[tab]) {
          statusMap[tab].forEach(s => params.append('statusList', s));
        }

        const { data } = await api.get('/api/hq/orders', { params });
        orders.value = data.content;
        totalPages.value = data.totalPages;
        totalCount.value = data.totalCount;
      } catch (error) {
        console.error('Lỗi khi tải danh sách đơn hàng:', error);
      } finally {
        loading.value = false;
      }
    }

    // Các watcher hiện có
    watch([search, searchDate, filter], () => {
      page.value = 1;
      fetchOrders();
    });

    watch(page, fetchOrders);

    // ✅ Gọi fetchOrders khi selectedFranchiseId thay đổi
    watch(() => props.selectedFranchiseId, (newValue, oldValue) => {
      if (newValue !== oldValue) {
        page.value = 1; // Đặt lại trang về 1
        fetchOrders();
      }
    });

    // Thuộc tính computed cho phân trang
    const paginationPages = computed(() => {
      const pages = [];
      const current = page.value;
      const total = totalPages.value;
      
      if (total <= 7) {
        // Nếu tổng số trang nhỏ hơn hoặc bằng 7, hiển thị tất cả
        for (let i = 1; i <= total; i++) {
          pages.push(i);
        }
      } else {
        // Nếu tổng số trang lớn hơn 7, bao gồm dấu ba chấm
        if (current <= 4) {
          // Khi trang hiện tại ở đầu
          for (let i = 1; i <= 5; i++) {
            pages.push(i);
          }
          pages.push('...');
          pages.push(total);
        } else if (current >= total - 3) {
          // Khi trang hiện tại ở cuối
          pages.push(1);
          pages.push('...');
          for (let i = total - 4; i <= total; i++) {
            pages.push(i);
          }
        } else {
          // Khi trang hiện tại ở giữa
          pages.push(1);
          pages.push('...');
          for (let i = current - 1; i <= current + 1; i++) {
            pages.push(i);
          }
          pages.push('...');
          pages.push(total);
        }
      }
      
      return pages;
    });

    onMounted(fetchOrders);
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
    gap: 50px;
    border-bottom: 1.5px solid #e9ecef;
    margin-top: -30px;
    margin-bottom: 10px;
    padding-left: 10px;
  }
  .order-form__tab {
    position: relative;
    font-size: 0.9rem;
    color: #888;
    font-weight: 500;
    padding: 4px 0 7px 0;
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
    height: 2px;
    background: #4066fa;
    border-radius: 2px 2px 0 0;
  }
  .order-form__header {
    display: flex;
    justify-content: flex-end;
    align-items: center;
    margin-bottom: 10px;
    gap: 10px;
  }
  .order-form__search-group {
    display: flex;
    gap: 5px;
    align-items: center;
  }
  .order-form__search-group input {
    height: 35px;
    border: 1px solid #e9ecef;
    border-radius: 6px;
    padding: 12px 8px;
    font-size: 0.8rem;
    width: 180px;
  }
  .order-form__search-group select {
    height: 35px;
    border: 1px solid #e9ecef;
    border-radius: 6px;
    padding: 0 7px;
    font-size: 0.8rem;
    background: #fff;
  }
  .order-form__search-group button {
    height: 28px;
    background: #4066fa;
    color: #fff;
    border: none;
    border-radius: 6px;
    padding: 0 12px;
    font-size: 0.5rem;
    font-weight: 100;
    cursor: pointer;
    transition: background 0.2s;
  }
  .order-form__search-group button:hover {
    background: #2746b6;
  }
  .order-table {
    border: 1px solid #eef0f4;
    border-radius: 10px;
    overflow: hidden;
    margin-bottom: 10px;
  }
  .order-table-header, .order-row {
    display: flex;
    align-items: center;
    padding: 0 16px;
  }
  .order-table-header {
    background: #f8f9fa;
    color: #495057;
    font-size: 13px;
    font-weight: 500;
    height: 40px;
    border-bottom: 1px solid #eef0f4;
  }
  .order-table-body .order-row {
    border-bottom: 1px solid #eef0f4;
  }
  .order-table-body .order-row:last-child {
    border-bottom: none;
  }
  .order-row {
    height: 48px;
    font-size: 14px;
    background: #fff;
    transition: background 0.2s;
  }
  .order-row:hover {
    background: #f8f9fa;
  }
  .col {
    text-align: center;
    padding: 0 8px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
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
    padding: 10px;
  }
  .order-link {
    color: #4066fa;
    text-decoration: underline;
    cursor: pointer;
    font-size: 0.95rem;
  }
  .order-status {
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
  .status-delivering,
  .status-delivered {
    background: #e0f0ff;
    color: #2563eb;
  }
  .order-form__pagination {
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
  .order-form__total {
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
  
  .order-register-btn:hover {
    font-size: 10px;
    height: 10px;
    width: 10px;
    background: #2746b6;
  }
  .deadline-btn {
    background: #4066fa;
    color: #fff;
    border: none;
    border-radius: 6px;
    padding: 8px 16px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.2s;
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .deadline-btn:hover {
    background: #2746b6;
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
  .order-table-body {
    min-height: 40px;
    display: flex;
    flex-direction: column;
    justify-content: center;
  }
  </style>