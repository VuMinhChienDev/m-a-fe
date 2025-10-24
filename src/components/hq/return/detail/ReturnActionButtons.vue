<template>
  <div class="return-actions">
    <button
      v-if="isPickedUp"
      class="btn complete"
      @click="showCompleteModal = true"
    >
      <span class="icon">✓</span> Hoàn tất thu hồi trả hàng
    </button>
    <!-- Chỉ hiển thị nút Từ chối/Xem xét khi ở trạng thái chờ tiếp nhận -->
    <template v-if="props.status === 'WAITING_FOR_RECEIPT' && !props.isEditing">
      <button class="btn reject" @click="showRejectModal = true">Từ chối</button>
      <button class="btn approve" @click="startReview">Xem xét</button>
    </template>
    <!-- Trong chế độ xem xét (nút Hủy/Hoàn tất xem xét được xử lý trực tiếp từ parent) -->
    <!-- Các nút cho trạng thái khác giữ nguyên -->
    <button
      v-if="isApproved"
      class="btn delivery"
      @click="showDeliveryModal = true"
    >
      <span class="icon">🚚</span> Nhập thông tin thu hồi trả hàng
    </button>
    <button
      v-if="isDelivering || isPickingUp"
      class="btn delivery-complete"
      @click="showDeliveryCompleteModal = true"
    >
      <span class="icon">🚚</span>
      <span>Nhập thông tin thu hồi trả hàng</span>
    </button>
    <button
      v-if="isDelivering"
      class="btn edit"
      @click="showEditDeliveryModal = true"
    >Sửa</button>
    <button class="btn print"><span class="icon">&#128424;</span> In phiếu trả hàng</button>
    <button class="btn close" @click="handleClose"><span class="icon">&#10005;</span> Đóng</button>

    <!-- Các modal giữ nguyên -->
    <RejectModal
      :visible="showRejectModal"
      @reject="handleReject"
      @cancel="showRejectModal = false"
    />
    <ReturnDeliveryInfoModal
      :visible="showDeliveryModal"
      :initial-info="latestDeliveryInfo"
      @confirm="handleDeliveryConfirm"
      @cancel="showDeliveryModal = false"
    />
    <ReturnDeliveryCompleteModal
      :visible="showDeliveryCompleteModal"
      :returnData="props.returnData"
      @confirm="handleDeliveryComplete"
      @cancel="showDeliveryCompleteModal = false"
    />
    <DeliveryInfoModal
      v-if="showEditDeliveryModal"
      :visible="showEditDeliveryModal"
      :initial-info="deliveryInfo"
      @confirm="handleEditDeliveryConfirm"
      @cancel="showEditDeliveryModal = false"
    />
    <PickedUpCompleteModal
      :visible="showCompleteModal"
      @confirm="handleCompleteReturn"
      @cancel="showCompleteModal = false"
    />
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import RejectModal from '@/components/hq/orders/modal/RejectModal.vue';
import DeliveryInfoModal from '@/components/hq/orders/modal/DeliveryInfoModal.vue';
import ReturnDeliveryCompleteModal from './ReturnDeliveryCompleteModal.vue';
import ReturnDeliveryInfoModal from './ReturnDeliveryInfoModal.vue';
import api from '@/lib/api';
import { useToast } from '@/composables/useToast';
import PickedUpCompleteModal from '@/components/hq/return/modal/PickedUpCompleteModal.vue';

const props = defineProps({
  returnId: [String, Number],
  rejectedReason: String,
  status: String,
  deliveryInfo: Object,
  isEditing: Boolean,
  returnData: Object
});

const showRejectModal = ref(false);
const showDeliveryModal = ref(false);
const showDeliveryCompleteModal = ref(false);
const showEditDeliveryModal = ref(false);
const showCompleteModal = ref(false);

const isApproved = computed(() => props.status === 'APPROVED');
const isDelivering = computed(() => props.status === 'DELIVERING');
const isPickingUp = computed(() => props.status === 'PICKING_UP');
const isPickedUp = computed(() => props.status === 'PICKED_UP');

const emit = defineEmits(['update:isEditing', 'refreshReturn', 'close']);

const toast = useToast();

// Lấy thông tin vận chuyển mới nhất (từ returnData)
const latestDeliveryInfo = computed(() => ({
  deliveryCompany: props.returnData?.deliveryCompany || '',
  driverName: props.returnData?.driverName || '',
  driverPhone: props.returnData?.driverPhone || '',
  trackingNumber: props.returnData?.trackingNumber || ''
}));

// Ghi log để kiểm tra: giá trị latestDeliveryInfo khi mở modal
watch(
  () => [showDeliveryModal.value, showDeliveryCompleteModal.value, latestDeliveryInfo.value],
  ([showInfo, showComplete, info]) => {
    if (showInfo) {
      console.log('MỞ MODAL THÔNG TIN - latestDeliveryInfo:', info);
    }
    if (showComplete) {
      console.log('MỞ MODAL HOÀN TẤT - latestDeliveryInfo:', info);
    }
  },
  { immediate: true, deep: true }
);

function handleClose() {
  emit('close');
}
function startReview() {
  emit('update:isEditing', true);
}

async function handleReject(reason) {
  try {
    await api.patch(`/api/hq/return/${props.returnId}/reject`, {
      rejectReason: reason
    });
    showRejectModal.value = false;
    emit('refreshReturn');
    toast.success('Đã hoàn tất xử lý từ chối.');
  } catch (e) {
    console.error('Yêu cầu từ chối thất bại:', e);
    toast.error('Xử lý từ chối thất bại. Vui lòng thử lại.');
  }
}

async function handleDeliveryConfirm(deliveryInfo) {
  try {
    await api.patch(`/api/hq/return/${props.returnId}/delivery`, {
      deliveryCompany: deliveryInfo.deliveryCompany,
      trackingNumber: deliveryInfo.trackingNumber,
      name: deliveryInfo.name,
      phone: deliveryInfo.phone
    });
    showDeliveryModal.value = false;
    emit('refreshReturn');
    toast.success('Thông tin vận chuyển đã được đăng ký.');
  } catch (e) {
    toast.error('Đăng ký thông tin vận chuyển thất bại.');
  }
}

async function handleDeliveryComplete(deliveryInfo) {
  try {
    await api.patch(`/api/hq/return/${props.returnId}/delivered-at`, {
      deliveredAt: deliveryInfo.deliveredAt
    });
    showDeliveryCompleteModal.value = false;
    emit('refreshReturn');
    toast.success('Ngày hoàn tất vận chuyển đã được lưu.');
  } catch (e) {
    toast.error('Lưu ngày hoàn tất vận chuyển thất bại.');
  }
}

async function handleEditDeliveryConfirm(deliveryInfo) {
  try {
    await api.patch(`/api/hq/return/${props.returnId}/delivery`, {
      deliveryCompany: deliveryInfo.deliveryCompany,
      trackingNumber: deliveryInfo.trackingNumber,
      name: deliveryInfo.name,
      phone: deliveryInfo.phone
    });
    showEditDeliveryModal.value = false;
    emit('refreshReturn');
    toast.success('Thông tin vận chuyển đã được chỉnh sửa.');
  } catch (e) {
    toast.error('Chỉnh sửa thông tin vận chuyển thất bại.');
  }
}

async function handleCompleteReturn() {
  try {
    await api.patch(`/api/hq/return/${props.returnId}/complete`);
    showCompleteModal.value = false;
    emit('refreshReturn');
    toast.success('Trả hàng đã được hoàn tất.');
  } catch (e) {
    toast.error('Xử lý hoàn tất trả hàng thất bại.');
  }
}
</script>

<style scoped>
.return-actions {
  display: flex;
  gap: 15px;
  justify-content: flex-end;
}
.btn {
  padding: 6px 13px;
  border-radius: 8px;
  border: 1px solid #e0e0e0;
  background: #fff;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s, color 0.15s, border 0.15s;
  display: flex;
  align-items: center;
  gap: 6px;
}
.btn.reject {
  color: #d32f2f;
  border-color: #ffd6d6;
}
.btn.approve {
  color: #388e3c;
  border-color: #c8e6c9;
}
.btn.cancel-review {
  color: #d32f2f;
  border-color: #ffd6d6;
}
.btn.edit,
.btn.print,
.btn.close {
  color: #1976d2;
  border-color: #bbdefb;
}
.btn:hover {
  background: #f5faff;
}
.icon {
  font-size: 15px;
  vertical-align: middle;
}
.btn.delivery {
  color: #1976d2;
  border-color: #bbdefb;
  background-color: #e3f2fd;
}
.btn.delivery-complete {
  color: #388e3c;
  border-color: #c8e6c9;
  background-color: #e8f5e9;
}
.btn.complete {
  color: #388e3c;
  border-color: #c8e6c9;
  background-color: #e8f5e9;
}
</style>
