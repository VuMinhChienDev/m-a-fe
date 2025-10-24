<template>
    <div class="order-actions">
        <!-- Nút từ chối: Chỉ hiển thị khi trạng thái là đang xem xét hoặc đã xem xét -->
        <button
        v-if="(isReviewing || isReviewed) && !isRejected"
        class="btn reject"
        @click="showRejectModal = true"
        >Từ chối</button>

        <!-- Nút hoàn tất xem xét: Chỉ hiển thị khi trạng thái là đang xem xét -->
        <button
        v-if="isReviewing && !isRejected"
        class="btn approve"
        @click="showModal = true"
        >Hoàn tất xem xét</button>

        <!-- Nút hủy xem xét: Chỉ hiển thị khi trạng thái là đã xem xét -->
        <button
        v-if="isReviewed && !isRejected"
        class="btn cancel-review"
        @click="showCancelModal = true"
        >Hủy xem xét</button>

        <!-- Nút nhập thông tin giao hàng -->
        <button
        v-if="isApproved"
        class="btn delivery"
        @click="showDeliveryModal = true"
        >
        <span class="icon">🚚</span>
        Nhập thông tin giao hàng
        </button>

        <button
        v-if="isDelivering"
        class="btn delivery-complete"
        @click="showDeliveryCompleteModal = true"
        >
        <span class="icon">✓</span>
        Xử lý hoàn tất giao hàng
        </button>

        <button
        v-if="isDelivering"
        class="btn edit"
        @click="showEditDeliveryModal = true"
        >Chỉnh sửa</button>

        <button
        v-if="['APPROVED', 'DELIVERING', 'DELIVERED'].includes(order?.status)"
        class="btn print"
        @click="showPrintModal = true"
        >
            <span class="icon">&#128424;</span> In đơn hàng
        </button>

        <button class="btn close" @click="handleClose"><span class="icon">&#10005;</span> Đóng</button>

        <ConfirmModal
          :visible="showModal"
          @confirm="handleConfirm"
          @cancel="showModal = false"
        />

        <RejectModal
          :visible="showRejectModal"
          @reject="handleReject"
          @cancel="showRejectModal = false"
        />

        <ConfirmCancelModal
          :visible="showCancelModal"
          @confirm="handleCancelReview"
          @cancel="showCancelModal = false"
        />

        <DeliveryInfoModal
          :visible="showDeliveryModal"
          @confirm="handleDeliveryConfirm"
          @cancel="showDeliveryModal = false"
        />

        <DeliveryCompleteModal
          :visible="showDeliveryCompleteModal"
          :delivery-info="deliveryInfo"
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

        <!-- Modal in đơn hàng -->
        <OrderPrintModal2
          :visible="showPrintModal"
          :order="order"
          @close="showPrintModal = false"
        />
    </div>
</template>

<script setup>
import { computed, ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import ConfirmModal from '@/components/hq/orders/modal/ConfirmModal.vue';
import RejectModal from '@/components/hq/orders/modal/RejectModal.vue';
import ConfirmCancelModal from '@/components/hq/orders/modal/ConfirmCancelModal.vue';
import DeliveryInfoModal from '@/components/hq/orders/modal/DeliveryInfoModal.vue';
import DeliveryCompleteModal from '@/components/hq/orders/modal/DeliveryCompleteModal.vue';
import OrderPrintModal2 from '../modal/OrderPrintModal2.vue';
import api from '@/lib/api';
import { useAuthStore } from '@/stores/auth';

const auth = useAuthStore();

const props = defineProps({
  orderId: {
    type: [String, Number],
    required: true
  },
  rejectedReason: String,
  status: String,
  deliveryInfo: Object,
  order: Object,
});

const showModal = ref(false);
const showRejectModal = ref(false);
const showCancelModal = ref(false);
const showDeliveryModal = ref(false);
const showDeliveryCompleteModal = ref(false);
const showEditDeliveryModal = ref(false);
const showPrintModal = ref(false); // Trạng thái modal in đơn hàng

const isRejected = computed(() => props.status === 'REJECTED');
const isReviewed = computed(() => props.status === 'REVIEW_COMPLETED');
const isReviewing = computed(() => props.status === 'REVIEWING'); // Đang xem xét
const isApproved = computed(() => props.status === 'APPROVED');
const isDelivering = computed(() => props.status === 'DELIVERING');

const emits = defineEmits(['refreshOrder', 'close']);

function handleClose() {
  emits('close');
}

const router = useRouter();

async function handleConfirm() {
  showModal.value = false;
  try {
    await api.patch(`/api/hq/orders/${props.orderId}/review-complete`);
    emits('refreshOrder'); // Thông báo cho parent khi thành công
  } catch (e) {
    console.error('Xử lý hoàn tất xem xét thất bại.', e);
  }
}

async function handleCancelReview() {
  showCancelModal.value = false;
  try {
    await api.patch(`/api/hq/orders/${props.orderId}/review-cancel`);
    emits('refreshOrder');
  } catch (e) {
    console.error('Xử lý hủy xem xét thất bại.', e);
  }
}

async function handleReject(reason) {
  showRejectModal.value = false;
  try {
    await api.patch(`/api/hq/orders/${props.orderId}/reject`, { reason });
    emits('refreshOrder'); // Thông báo cho parent khi thành công
  } catch (e) {
    console.error('Xử lý từ chối thất bại.', e);
  }
}

async function handleDeliveryConfirm(deliveryInfo) {
  try {
    await api.patch(`/api/hq/orders/${props.orderId}/delivery`, {
      deliveryCompany: deliveryInfo.deliveryCompany,
      trackingNumber: deliveryInfo.trackingNumber,
      name: deliveryInfo.name,
      phone: deliveryInfo.phone
    });
    showDeliveryModal.value = false;
    emits('refreshOrder');
  } catch (e) {
    console.error('Đăng ký thông tin giao hàng thất bại.', e);
  }
}

async function handleDeliveryComplete(deliveryInfo) {
  try {
    await api.patch(`/api/hq/orders/${props.orderId}/delivery`, {
      deliveryCompany: deliveryInfo.deliveryCompany,
      trackingNumber: deliveryInfo.trackingNumber,
      name: deliveryInfo.name,
      phone: deliveryInfo.phone,
      deliveredAt: deliveryInfo.deliveredAt
    });
    showDeliveryCompleteModal.value = false;
    emits('refreshOrder');
  } catch (e) {
    console.error('Xử lý hoàn tất giao hàng thất bại.', e);
  }
}

async function handleEditDeliveryConfirm(deliveryInfo) {
  try {
    await api.patch(`/api/hq/orders/${props.orderId}/delivery`, {
      deliveryCompany: deliveryInfo.deliveryCompany,
      trackingNumber: deliveryInfo.trackingNumber,
      name: deliveryInfo.name,
      phone: deliveryInfo.phone
    });
    showEditDeliveryModal.value = false;
    emits('refreshOrder');
  } catch (e) {
    console.error('Chỉnh sửa thông tin giao hàng thất bại.', e);
  }
}

onMounted(() => {
  console.log("Dữ liệu đơn hàng: ", props.order)
  console.log("Ngày phát hành: ", new Date())
  console.log("Người phụ trách: ", auth.userName)
  console.log("Liên hệ: ", auth.userEmail)
  console.log("Tên chi nhánh: ", props.order.franchiseName)
  console.log("Mã chi nhánh: ", props.order.franchiseCode)
  console.log("Người đại diện: ", props.order.ceoName)
  console.log("Mã số doanh nghiệp: ", props.order.businessNumber)
  console.log("Địa chỉ: ", props.order.franchiseAddress)
  console.log("Số điện thoại: ", props.order.franchisePhone)
  console.log("Mã đơn hàng: ", props.order.code)
  console.log("Ngày yêu cầu đơn hàng: ", props.order.orderDate)
  console.log("Tổng số lượng đơn hàng: ", props.order.totalQuantity)
  console.log("Tổng giá trị đơn hàng: ", props.order.totalAmount)
  console.log(props.order.products)
  console.log("Mã sản phẩm: ", props.order.products[0].code)
  console.log("Tên sản phẩm: ", props.order.products[0].name)
  console.log("Loại sản phẩm: ", props.order.products[0].productTypeName)
  console.log("Nhóm sản phẩm: ", props.order.products[0].productGroupName)
  console.log("Quy cách: ", props.order.products[0].spec)
  console.log("Đơn giá: ", props.order.products[0].salePrice)
  console.log("Số lượng: ", props.order.products[0].quantity)
  console.log("Đơn vị: ", props.order.products[0].unit)
  console.log("Giá trị: ", props.order.products[0].quantity)
  console.log("Tổng cộng: ", props.order.totalAmount)
  console.log("(Chữ ký): ", auth.userSignUrl)
})
</script>

<style scoped>
.order-actions {
  display: flex;
  gap: 15px;
  justify-content: flex-end;
  /* margin: 40px 55px -70px 0; */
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
  margin-top: -10px;
  gap: 7px;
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
</style>