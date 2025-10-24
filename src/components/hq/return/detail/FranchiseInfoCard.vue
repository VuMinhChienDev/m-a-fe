<template>
    <div class="card">
      <div class="card-title">
        <span class="icon">⭐</span>
        Thông tin cửa hàng nhượng quyền
      </div>
        <div class="info-grid">
          <div class="label">Tên cửa hàng nhượng quyền</div>
          <div class="value">{{ returnData.franchiseName }}</div>
          
          <div class="label">Mã cửa hàng nhượng quyền</div>
          <div class="value">{{ returnData.franchiseCode }}</div>
  
          <div class="label">Mã số doanh nghiệp</div>
          <div class="value">{{ returnData.businessNumber }}</div>
  
          <div class="label">Tên đại diện</div>
          <div class="value">{{ returnData.ceoName }}</div>
  
          <div class="label">Ngày ký hợp đồng</div>
          <div class="value">{{ returnData.franchiseSignedAt }}</div>
  
          <div class="label">Địa chỉ</div>
          <div class="value">{{ returnData.franchiseAddress }}</div>
  
          <div class="label">Mã bưu điện</div>
          <div class="value">{{ returnData.zipCode }}</div>
  
          <div class="label">Số điện thoại</div>
          <div class="value">{{ returnData.franchisePhone }}</div>
      </div>
    </div>
</template>

<script setup>
const props = defineProps({
  returnData: Object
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