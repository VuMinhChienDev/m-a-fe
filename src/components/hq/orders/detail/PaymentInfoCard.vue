<template>
  <div class="card">
    <div class="card-title">
      <span class="icon">📄</span>
      Thông tin phê duyệt
    </div>
    <div class="info-grid">
      <div class="label">Mã phê duyệt</div>
      <div class="value">{{ order.approvalCode || '-' }}</div>

      <div class="label">Người yêu cầu phê duyệt</div>
      <div class="value">{{ order.approvalRequester || '-' }}</div>

      <div class="label">Thời điểm lập yêu cầu</div>
      <div class="value">{{ order.approvalRequestedAt || '-' }}</div>

      <div class="label">Trạng thái phê duyệt</div>
      <div class="value">{{ approvalStatusText || '-' }}</div>

      <div class="label">Thời điểm hoàn tất phê duyệt</div>
      <div class="value">{{ order.approvalCompletedAt || '-' }}</div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  order: Object
});

const approvalStatusText = computed(() => {
  switch (props.order.approvalStatus) {
    case 'PENDING':
      return 'Đang chờ phê duyệt';
    case 'APPROVED':
      return 'Phê duyệt hoàn tất';
    case 'REJECTED':
      return 'Bị từ chối';
    default:
      return 'Trước khi phê duyệt';
  }
});

const statusClass = computed(() => {
  switch (props.order.approvalStatus) {
    case 'PENDING':
      return 'pending';
    case 'APPROVED':
      return 'approved';
    case 'REJECTED':
      return 'rejected';
    default:
      return 'before-approval';
  }
});
</script>

<style scoped>
.card {
  border: 1px solid #e9ecef;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(30, 41, 59, 0.04);
  padding: 25px 24px;
  margin-bottom: 20px;
  background: #fff;
  max-width: 100%;
  width: 100%;
}

.card-title {
  font-weight: bold;
  font-size: 15px;
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.icon {
  font-size: 18px;
}

.info-grid {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr 1fr;
  row-gap: 12px;
  column-gap: 16px;
  align-items: center;
}

.label {
  color: #6b7280;
  font-size: 13px;
}

.value {
  font-size: 13px;
  font-weight: 500;
  margin: 0 30px;
  text-align: right;
}

.pending {
  background-color: #fef3c7;
  color: #b45309;
}

.approved {
  background-color: #d1fae5;
  color: #047857;
}

.rejected {
  background-color: #fee2e2;
  color: #b91c1c;
}
</style>
