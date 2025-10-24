<template>
  <div class="card">
    <div class="card-title">
      <span class="icon">🚚</span>
      Thông tin thu hồi trả hàng
    </div>
    <div class="info-grid">
      <div class="label">Công ty vận chuyển</div>
      <div class="value">{{ displayValue(returnData.deliveryCompany) }}</div>

      <div class="label">Tên tài xế</div>
      <div class="value">{{ displayValue(returnData.driverName) }}</div>

      <div class="label">Số điện thoại tài xế</div>
      <div class="value">{{ displayValue(returnData.driverPhone) }}</div>

      <div class="label">Số vận đơn</div>
      <div class="value">{{ displayValue(returnData.trackingNumber) }}</div>

      <div class="label">Ngày giao hàng</div>
      <div class="value">{{ formatDate(returnData.deliveredAt) }}</div>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  returnData: Object
});

function displayValue(val) {
  return val === null || val === undefined || val === '' ? '-' : val;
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
</script>

  
  <style scoped>
 .card {
  border: 1px solid #e9ecef;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(30, 41, 59, 0.04);
  padding: 25px 24px;
  margin-top: 20px;
  margin-bottom: 24px;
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
  grid-template-columns: 1fr 1fr 1fr 1fr; /* label-value × 2셋 */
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
  </style>
  