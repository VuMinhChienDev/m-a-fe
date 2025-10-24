<template>
  <div class="purchase-order-detail">
    <!-- Header với các nút hành động -->
    <div class="header-actions">
      <button class="btn btn-primary">In đơn đặt hàng</button>
      <button class="btn btn-primary" @click="editOrder">Sửa</button>
      <button class="btn btn-primary" @click="cancelOrder">Hủy</button>
      <button class="btn btn-primary" @click="$emit('close')">Đóng</button>
    </div>

    <!-- Phần thông tin đơn đặt hàng -->
    <div class="section">
      <h2 class="section-title">Thông tin đơn đặt hàng</h2>
      <div class="info-grid">
        <div class="info-row">
          <div class="label">Tiêu đề</div>
          <div class="value">{{ detail.title }}</div>
          <div class="label">Trạng thái đơn hàng</div>
          <div class="value">{{ detail.statusLabel }}</div>
        </div>
        <div class="info-row">
          <div class="label">Ngày giao hàng mong muốn</div>
          <div class="value">{{ detail.requestedDeliveryDate }}</div>
          <div class="label">Số đơn hàng</div>
          <div class="value">{{ detail.code }}</div>
        </div>
        <div class="info-row">
          <div class="label">Người phụ trách</div>
          <div class="value">{{ detail.userName }}</div>
          <div class="label">Email người phụ trách</div>
          <div class="value">{{ detail.userEmail }}</div>
        </div>
      </div>
    </div>

    <!-- Phần thông tin nhà cung cấp -->
    <div class="section">
      <h2 class="section-title">Thông tin nhà cung cấp</h2>
      <div class="info-grid">
        <div class="info-row">
          <div class="label">Tên nhà cung cấp</div>
          <div class="value">{{ detail.supplier?.name || '' }}</div>
          <div class="label">Tên đại diện</div>
          <div class="value">{{ detail.supplier?.ceoName || '' }}</div>
        </div>
        <div class="info-row">
          <div class="label">Mã số doanh nghiệp</div>
          <div class="value">{{ detail.supplier?.businessNumber || '' }}</div>
          <div class="label">Mã bưu điện</div>
          <div class="value">{{ detail.supplier?.zipcode || '' }}</div>
        </div>
        <div class="info-row">
          <div class="label">Mã nhà cung cấp</div>
          <div class="value">{{ detail.supplier?.code || '' }}</div>
          <div class="label">Số điện thoại</div>
          <div class="value">{{ detail.supplier?.companyPhone || '' }}</div>
        </div>
        <div class="info-row">
          <div class="label">Địa chỉ</div>
          <div class="value">{{ detail.supplier?.address || '' }}</div>
          <div class="label">Ngày ký hợp đồng</div>
          <div class="value contract-date">{{ formatDateOnly(detail.supplier?.signedAt) }}</div>
        </div>
      </div>
    </div>

    <!-- Phần lịch sử đơn đặt hàng -->
    <div class="section">
      <h2 class="section-title">Lịch sử đơn đặt hàng</h2>
      <div class="table-container">
        <table class="order-table">
          <thead>
            <tr>
              <th>STT</th>
              <th>Mã vật tư</th>
              <th>Tên vật tư</th>
              <th>Đơn giá mua</th>
              <th>Số lượng</th>
              <th>Đơn vị</th>
              <th>Quy cách</th>
              <th>Loại vật tư</th>
              <th>Nhóm vật tư</th>
              <th>Thuộc tính vật tư</th>
              <th>Ghi chú</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, idx) in detail.products || []" :key="item.id">
              <td>{{ idx + 1 }}</td>
              <td>{{ item.productCode }}</td>
              <td>{{ item.productName }}</td>
              <td>{{ formatNumber(item.purchasePrice) }}</td>
              <td>{{ formatNumber(item.quantity) }}</td>
              <td>{{ item.purchaseUnit }}</td>
              <td>{{ item.standard }}</td>
              <td>{{ item.productTypeName }}</td>
              <td>{{ item.productGroupName }}</td>
              <td>{{ item.productAttributeName }}</td>
              <td>{{ item.remarks || '' }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Phần thông tin thanh toán (tạm thời, nếu không có dữ liệu thì để trống) -->
    <div class="section">
      <h2 class="section-title">Thông tin thanh toán</h2>
      <div class="info-grid">
        <div class="info-row">
          <div class="label">Mã thanh toán</div>
          <div class="value empty">{{ detail.paymentCode || '' }}</div>
          <div class="label">Trạng thái thanh toán</div>
          <div class="value empty">{{ detail.paymentStatus || '' }}</div>
        </div>
        <div class="info-row">
          <div class="label">Người yêu cầu thanh toán</div>
          <div class="value empty">{{ detail.paymentRequester || '' }}</div>
          <div class="label">Người phụ trách thanh toán</div>
          <div class="value empty">{{ detail.paymentManager || '' }}</div>
        </div>
        <div class="info-row">
          <div class="label">Ngày lập</div>
          <div class="value empty">{{ detail.draftDate || '' }}</div>
          <div class="label">Ngày hoàn tất thanh toán</div>
          <div class="value empty">{{ detail.completionDate || '' }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '@/lib/api'
import { useToast } from '@/composables/useToast'

const props = defineProps({ orderId: Number })
const emit = defineEmits(['close', 'edit', 'refresh-list'])
const { success, error } = useToast()

const detail = ref({
  products: [],
  supplier: {}
})

function formatNumber(val) {
  if (val == null) return ''
  return val.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

function formatDateOnly(val) {
  if (!val) return ''
  // ISO 형식일 경우 날짜만 추출
  return val.split('T')[0]
}

onMounted(async () => {
  if (!props.orderId) return
  const res = await api.get(`/api/hq/purchaseorder/${props.orderId}`)
  detail.value = {
    ...res.data,
    statusLabel: getStatusText(res.data.status)
  }
})

function getStatusText(status) {
  const map = {
    DRAFT: 'Lưu nháp',
    APPROVED: 'Hoàn tất phê duyệt',
    REJECTED: 'Bị từ chối',
    REQUEST_PENDING: 'Chờ đặt hàng',
    CANCELED: 'Hủy đơn hàng'
  }
  return map[status] || status
}

function editOrder() {
  emit('edit', detail.value)
}

async function cancelOrder() {
  try {
    await api.put(`/api/hq/purchaseorder/${props.orderId}/cancel`)
    detail.value.status = 'CANCELED'
    detail.value.statusLabel = getStatusText('CANCELED')
    success('Đơn hàng đã được hủy.')
    emit('close')
    emit('refresh-list')
  } catch (e) {
    error('Hủy đơn hàng thất bại.')
  }
}
</script>

<style scoped>
.purchase-order-detail {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
  /* font-family: 'Malgun Gothic', sans-serif; */
}
.header-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-bottom: 20px;
}
.btn {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}
.btn-primary {
  background-color: transparent !important;
  color: #1976d2 !important;
  border: 1.5px solid #bbdefb !important;
}
.btn-primary:hover {
  opacity: 0.9;
}
.section {
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  margin-bottom: 20px;
  overflow: hidden;
}
.section-title {
  background-color: #f9fafb;
  padding: 16px 20px;
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #374151;
  border-bottom: 1px solid #e5e7eb;
}
.info-grid {
  padding: 0;
}
.info-row {
  display: grid;
  grid-template-columns: 150px 1fr 150px 1fr;
  border-bottom: 1px solid #e5e7eb;
}
.info-row:last-child {
  border-bottom: none;
}
.label {
  background-color: #f9fafb;
  padding: 12px 16px;
  border-right: 1px solid #e5e7eb;
  font-weight: 500;
  color: #374151;
  font-size: 14px;
  display: flex;
  align-items: center;
}
.value {
  padding: 12px 16px;
  border-right: 1px solid #e5e7eb;
  color: #1f2937;
  font-size: 14px;
  display: flex;
  align-items: center;
  background-color: #f3f4f6;
}
.value:last-child {
  border-right: none;
}
.value.empty {
  background-color: #f9fafb;
  color: #9ca3af;
}
.contract-date {
  color: #3b82f6;
  font-weight: 500;
}
.table-container {
  overflow-x: auto;
}
.order-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
}
.order-table th,
.order-table td {
  padding: 12px 8px;
  text-align: center;
  border-bottom: 1px solid #e5e7eb;
  border-right: 1px solid #e5e7eb;
}
.order-table th {
  background-color: #f9fafb;
  font-weight: 600;
  color: #374151;
}
.order-table td {
  color: #1f2937;
  background-color: #f8f9fa;
}
.order-table th:last-child,
.order-table td:last-child {
  border-right: none;
}
.order-table tbody tr:last-child td {
  border-bottom: none;
}
@media (max-width: 768px) {
  .purchase-order-detail {
    padding: 10px;
  }
  .info-row {
    grid-template-columns: 1fr;
  }
  .label,
  .value {
    border-right: none;
    border-bottom: 1px solid #e5e7eb;
  }
  .header-actions {
    justify-content: center;
    flex-wrap: wrap;
  }
  .table-container {
    font-size: 12px;
  }
  .order-table th,
  .order-table td {
    padding: 8px 4px;
  }
}
</style> 