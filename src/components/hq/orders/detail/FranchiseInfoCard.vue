<template>
  <div class="card">
    <div class="card-title">
      <span class="icon">⭐</span>
      Thông tin chi nhánh
    </div>
    <div class="info-grid">
      <div class="label">Tên chi nhánh</div>
      <div class="value">{{ order.franchiseName }}</div>
      
      <div class="label">Mã chi nhánh</div>
      <div class="value">{{ order.franchiseCode }}</div>

      <div class="label">Mã số doanh nghiệp</div>
      <div class="value">{{ order.businessNumber }}</div>

      <div class="label">Tên người đại diện</div>
      <div class="value">{{ order.ceoName }}</div>

      <div class="label">Ngày ký hợp đồng</div>
      <div class="value">{{ order.franchiseSignedAt }}</div>

      <div class="label">Địa chỉ</div>
      <div class="value">{{ order.franchiseAddress }}</div>

      <div class="label">Mã bưu điện</div>
      <div class="value">{{ order.zipCode }}</div>

      <div class="label">Số điện thoại</div>
      <div class="value">{{ order.franchisePhone }}</div>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  order: Object
});
</script>

<style scoped>
.card {
  border: 1px solid #e9ecef;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(30, 41, 59, 0.04);
  padding: 25px 24px;
  margin-top: 20px;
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
  grid-template-columns: 1fr 1fr 1fr 1fr; /* label-value × 2 cặp */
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