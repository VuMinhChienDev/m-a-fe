<template>
  <div class="card order-card">
    <div class="order-title">
      <span class="order-icon">🛒</span>
      Thông tin đơn hàng
    </div>

    <!-- Hộp số đơn hàng & tổng số tiền đặt hàng -->
    <div class="info-box-row">
      <div class="info-box blue">
        <span class="label">Mã đơn hàng</span>
        <span class="value">{{ order.code || '-' }}</span>
      </div>
      <div class="info-box green">
        <span class="label">Tổng số tiền</span>
        <span class="value">{{ (order.totalAmount ?? 0).toLocaleString() }} đ</span>
      </div>
    </div>

    <!-- Ngày tháng, số lượng, trạng thái -->
    <div class="info-grid">
      <div class="label">Ngày đặt hàng</div>
      <div class="value">{{ order.orderDate || '-' }}</div>
      <div class="label">Tổng số lượng</div>
      <div class="value">{{ order.totalQuantity ? `${order.totalQuantity.toLocaleString()} cái` : '-' }}</div>
      <div class="label">Trạng thái đơn hàng</div>
      <div class="value order-status">{{ statusText || '-' }}</div>
    </div>

    <!-- Lý do từ chối -->
    <div class="reject-box" v-if="order.rejectedReason">
      <div class="reject-title">Lý do từ chối</div>
      <div class="reject-reason">{{ order.rejectedReason }}</div>
    </div>
  </div>
</template>


<script setup>
import { computed } from 'vue';
const props = defineProps({
  order: Object
});

const statusText = computed(() => {
  switch(props.order.status) {
    case 'WAITING_FOR_RECEIPT': return 'Chờ tiếp nhận';
    case 'RECEIPT_CANCELED': return 'Hủy tiếp nhận';
    case 'REJECTED': return 'Từ chối';
    case 'REVIEWING': return 'Đang xem xét';
    case 'REVIEW_COMPLETED': return 'Đã xem xét';
    case 'APPROVED': return 'Đã phê duyệt';
    case 'DELIVERING': return 'Đang giao hàng';
    case 'DELIVERED': return 'Đã giao hàng';
    default: return props.order.status;
  }
});
</script>

<style scoped>
.card.order-card {
  border: 1px solid #e9ecef;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(30, 41, 59, 0.04);
  padding: 25px 24px;
  margin-top: 20px;
  background: #fff;
  max-width: 100%;
  width: 100%;
}

.order-title {
  font-size: 15px;
  font-weight: 700;
  margin-bottom: 24px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.info-box-row {
  display: flex;
  gap: 24px;
  margin-bottom: 24px;
  max-width: 97%;
}

.info-box {
  flex: 1;
  border-radius: 8px;
  padding: 16px;
  color: #222;
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 13px;
}

.info-box .label {
  font-weight: 500;
  color: #3b3b3b;
}

.info-box .value {
  font-weight: 700;
  font-size: 13px;
}

.info-box.blue {
  background-color: #eef5ff;
  color: #1976d2;
}

.info-box.green {
  background-color: #e9f9ee;
  color: #388e3c;
}

.info-grid {
  display: grid;
  grid-template-columns: 150px 1fr 150px 1fr;
  row-gap: 12px;
  column-gap: 16px;
  align-items: center;
  margin-bottom: 24px;
}

.info-grid .label {
  color: #6b7280;
  margin-left: 5px;
  font-size: 13px;
  font-weight: 500;
}

.info-grid .value {
  font-size: 13px;
  font-weight: 500;
  margin: 0 30px;
  text-align: right;
}

.info-row {
  display: flex;
  gap: 48px;
  font-size: 15px;
  margin-bottom: 24px;
}

.sub-label {
  color: #888;
  font-weight: 500;
  margin-right: 8px;
}

.order-status {
  font-weight: 700;
  color: #1976d2;
}

.reject-box {
  background-color: #f8f9fa;
  border-radius: 8px;
  margin-left: -10px;
  padding: 16px;
  color: #333;
}

.reject-title {
  font-weight: 600;
  font-size: 13px;
  margin-bottom: 8px;
  color: #666;
}

.reject-reason {
  font-size: 13px;
  color: #444;
}

</style>