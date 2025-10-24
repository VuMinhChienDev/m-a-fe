<template>
    <div class="card">
      <div class="card-title">
        <span class="icon">🚚</span>
        Thông tin xuất kho
      </div>
      <div class="info-grid">
        <div class="label">Mã xuất kho</div>
        <div class="value">{{ order.outboundCode || '-' }}</div>
  
        <div class="label">Trạng thái xuất kho</div>
        <div class="value">{{ outboundStatusText }}</div>
  
        <div class="label">Ngày xuất kho</div>
        <div class="value">{{ order.outboundDate || '-' }}</div>
  
        <div class="label">Người phụ trách xuất kho</div>
        <div class="value">{{ order.outboundManager || '-' }}</div>
      </div>
    </div>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  order: Object
});

const outboundStatusText = computed(() => {
  if (!props.order.outboundCode) return 'Trước khi xuất kho';
  if (props.order.outboundCode && !props.order.outboundDate) return 'Chuẩn bị xuất kho';
  if (props.order.outboundDate) return 'Hoàn tất';
  return '-';
});
</script>
  
  <style scoped>
  .card {
    border: 1px solid #e9ecef;
    border-radius: 12px;
    box-shadow: 0 2px 8px rgba(30, 41, 59, 0.04);
    padding: 32px 24px;
    margin: 20px 0 10px -20px;     /* 위치 변경 */
    margin-bottom: 24px;
    background: #fff;
    max-width: 100%;
    width: 100%;
  }
  
  .card-title {
    font-weight: bold;
    font-size: 18px;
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
    font-size: 15px;
  }
  
  .value {
    font-size: 15px;
    font-weight: 500;
    margin: 0 30px;
    text-align: right;
  }
  </style>
  