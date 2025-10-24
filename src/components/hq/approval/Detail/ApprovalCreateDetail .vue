<template>
  <div class="approval-detail">
    <!-- Khu vực header -->
    <div class="detail-header">
      <div class="header-top">
        <!-- Menu tab (Tài liệu phê duyệt / Quy trình phê duyệt) -->
        <div class="tab-navigation">
          <div
            class="tab-item"
            :class="{ active: activeTab === 'document' }"
            @click="activeTab = 'document'"
          >
            Tài liệu phê duyệt
          </div>
          <div
            class="tab-item"
            :class="{ active: activeTab === 'approvalLine' }"
            @click="activeTab = 'approvalLine'"
          >
            Quy trình phê duyệt
          </div>
        </div>
        <!-- Các nút thao tác trên header -->
        <div class="header-actions">
          <button class="print-button" @click="showPdfModal = true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <polyline points="6,9 6,2 18,2 18,9" />
              <path
                d="M6,18H4a2,2,0,0,1-2-2V11a2,2,0,0,1,2-2H20a2,2,0,0,1,2,2v5a2,2,0,0,1-2,2H18"
              />
              <polyline points="6,14 6,22 18,22 18,14" />
            </svg>
            In tài liệu phê duyệt
          </button>
          <button class="close-button" @click="goBack">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
            Đóng
          </button>
        </div>
      </div>
    </div>

    <!-- Nội dung tab tài liệu phê duyệt -->
    <div v-if="activeTab === 'document'" class="detail-content">
      <div v-if="document">
        <!-- Phần thông báo yêu cầu phê duyệt (chỉ hiển thị khi đến lượt người dùng hiện tại) -->
        <div
          v-if="noticeInfo"
          class="notice-section"
          :class="
            noticeInfo.typeText === 'phê duyệt' ? 'notice-approve' : 'notice-coop'
          "
        >
          <div class="notice-icon">ℹ️</div>
          <div class="notice-text">
            <strong>Yêu cầu {{ noticeInfo.typeText === 'phê duyệt' ? 'phê duyệt' : 'phối hợp' }}</strong><br />
            {{ currentUserName }} {{ currentUserDutyName }} thân mến,
            Chúng tôi đề nghị bạn {{ noticeInfo.typeText === 'phê duyệt' ? 'phê duyệt' : 'phối hợp' }} lần thứ {{ noticeInfo.line.seq }}.
            Vui lòng xem xét tài liệu dưới đây và tiến hành phê duyệt hoặc từ chối.
          </div>
        </div>

        <!-- Phần tiêu đề tài liệu -->
        <div class="document-title-section">
          <h1 class="document-title">{{ document.title }}</h1>
          <div class="status-badges">
            <span
              :class="['status-badge', getDocumentStatusClass(document.status)]"
            >
              {{ getDocumentStatusText(document.status) }}
            </span>
          </div>
        </div>

        <!-- Thông tin cơ bản của tài liệu -->
        <div class="document-info">
          <div class="info-grid">
            <div class="info-item">
              <label>Ngày tạo:</label>
              <span>{{ formatDate(document.createdAt) }}</span>
            </div>
            <div class="info-item">
              <label>Người tạo:</label>
              <span>{{ document.drafterName }}</span>
            </div>
            <div class="info-item">
              <label>Mã tài liệu:</label>
              <span>{{ document.code }}</span>
            </div>
            <div class="info-item">
              <label>Tổng tiền:</label>
              <span class="amount">{{
                formatAmount(
                  document?.totalAmount ??
                    calculateTotalAmount(
                      documentContent?.history || document.history
                    )
                )
              }}</span>
            </div>
          </div>
        </div>

        <!-- Bảng chi tiết đơn hàng -->
        <div
          v-if="
            (documentContent?.history && documentContent.history.length > 0) ||
            (document.history && document.history.length > 0)
          "
          class="order-section"
        >
          <h2 class="section-title">{{ getHistorySectionTitle() }}</h2>
          <div class="order-table-container">
            <table class="order-table">
              <thead>
                <tr>
                  <th>NO.</th>
                  <th>Tên mặt hàng</th>
                  <th>Quy cách</th>
                  <th>Đơn vị</th>
                  <th>Số lượng</th>
                  <th>Đơn giá</th>
                  <th>Thành tiền</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="(item, index) in documentContent?.history ||
                  document.history"
                  :key="item.historyId || index"
                >
                  <td>{{ index + 1 }}</td>
                  <td>{{ item.productName }}</td>
                  <td>{{ item.spec }}</td>
                  <td>{{ item.purchaseUnit }}</td>
                  <td>{{ item.quantity }}</td>
                  <td>{{
                    formatAmount(
                      item.amount ??
                        item.quantity * (item.salePrice || item.purchasePrice)
                    )
                  }}</td>
                  <td>{{
                    formatAmount(
                      item.amount ??
                        item.quantity * (item.salePrice || item.purchasePrice)
                    )
                  }}</td>
                </tr>
              </tbody>
              <tfoot>
                <tr class="total-row">
                  <td colspan="6" class="total-label">Tổng cộng</td>
                  <td class="total-amount">{{
                    formatAmount(
                      document?.totalAmount ??
                        calculateTotalAmount(
                          documentContent?.history || document.history
                        )
                    )
                  }}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        <!-- Phần ghi chú -->
        <div
          v-if="documentContent?.remarks || document.remarks"
          class="notes-section"
        >
          <h2 class="section-title">Ghi chú</h2>
          <div class="notes-content">
            <p>{{ documentContent?.remarks || document.remarks }}</p>
          </div>
        </div>

        <!-- Phần tệp đính kèm -->
        <div
          v-if="
            (documentContent?.files && documentContent.files.length > 0) ||
            (document.files && document.files.length > 0)
          "
          class="attachments-section"
        >
          <h2 class="section-title">Tệp đính kèm</h2>
          <div class="attachment-list">
            <div
              v-for="file in documentContent?.files || document.files"
              :key="file.fileId || file.id"
              class="attachment-item"
            >
              <div class="file-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path
                    d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"
                  />
                  <polyline points="14,2 14,8 20,8" />
                </svg>
              </div>
              <div class="file-info">
                <span class="file-name">{{ file.fileName || file.name }}</span>
              </div>
              <a :href="file.url" target="_blank" class="download-button">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7,10 12,15 17,10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </div>
      <div v-else class="loading-state"> Đang tải nội dung tài liệu... </div>
    </div>

    
    <div v-if="activeTab === 'approvalLine'" class="detail-content">
      <ApprovalLineDetail
        :approval-id="document.approvalId"
        :approval-detail="document"
      />
    </div>

 
    <ApprovalActionButtons
      v-if="isCurrentUserTurn"
      :document="document"
      @refresh-list="$emit('refresh-list')"
      @close-detail="goBack"
    />


    <ApprovalPdfModal
      v-if="showPdfModal"
      :approval-id="document.approvalId"
      :is-visible="showPdfModal"
      @close="showPdfModal = false"
    />
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from "vue";
import { useRouter } from "vue-router";
import api from "@/lib/api";
import ApprovalLineDetail from "./ApprovalLineDetail.vue";
import ApprovalActionButtons from "./ApprovalActionButtons.vue";
import { useAuthStore } from "@/stores/auth";
import ApprovalPdfModal from "@/views/hq/approval/pdf/ApprovalPdfModal.vue";

const router = useRouter();

const showPdfModal = ref(false);


const activeTab = ref("document"); // 'document' or 'approvalLine'

const emit = defineEmits(["close-detail", "approve", "reject", "refresh-list"]);

const props = defineProps({
  document: {
    type: Object,
    required: false,
    default: null,
  },
  approvalId: {
    type: [String, Number],
    required: false,
  },
  isCurrentUserTurn: {
    type: Boolean,
    default: null, 
  },
  currentUserId: {
    type: [String, Number],
    required: false,
  },
});


const approvalLine = ref(null);
const documentContent = ref(null);
const document = ref(null);
const authStore = useAuthStore();


const currentUserName = computed(() => authStore.userName);
const currentUserDutyName = computed(() => authStore.dutyName);


const currentUserLine = computed(() => {
  if (!document.value?.lines || !props.currentUserId) return null;
  return document.value.lines.find(
    (line) =>
      String(line.id) === String(props.currentUserId) &&
      (line.type === "APPROVER" || line.type === "COOPERATOR") &&
      line.status === "WAITING"
  );
});


const isCurrentUserTurn = computed(() => {
  if (!document.value?.lines || !props.currentUserId) return false;
  return document.value.lines.find(
    (line) =>
      String(line.id) === String(props.currentUserId) &&
      (line.type === "APPROVER" || line.type === "COOPERATOR") &&
      line.status === "WAITING"
  );
});


const noticeInfo = computed(() => {
  if (!currentUserLine.value) return null;
  const typeText = currentUserLine.value.type === "APPROVER" ? "phê duyệt" : "phối hợp";
  return {
    line: currentUserLine.value,
    typeText,
  };
});


const fetchApprovalData = async () => {
  if (props.approvalId) {
    try {
      const [contentResponse, linesResponse] = await Promise.all([
        api.get(`/api/hq/approvals/detail/${props.approvalId}/content`),
        api.get(`/api/hq/approvals/detail/${props.approvalId}/lines`),
      ]);

  
      const documentContentData = Array.isArray(contentResponse.data)
        ? contentResponse.data[0]
        : contentResponse.data;

     
      const approvalLines = linesResponse.data;

  
      document.value = {
        ...documentContentData,
        lines: Array.isArray(approvalLines)
          ? approvalLines
          : approvalLines.line,
      };
  console.log("ApprovalCreateDetail - thiết lập document:", document.value);
    } catch (error) {
      console.error("Lỗi khi lấy chi tiết phê duyệt:", error);
      document.value = null;
    }
  } else if (props.document) {
    document.value = props.document;
  }
};

// Lấy thông tin dòng phê duyệt
const fetchApprovalLine = async () => {
  if (!document.value?.approvalId) return;
  try {
    const response = await api.get(
      `/api/hq/approvals/detail/${document.value.approvalId}/lines`
    );
    approvalLine.value = response.data;
  } catch (error) {
    console.error("Lấy thông tin dòng phê duyệt thất bại.", error);
  }
};

// Lấy nội dung chi tiết tài liệu
const fetchDocumentContent = async () => {
  if (!document.value?.approvalId) return;
  try {
    const response = await api.get(
      `/api/hq/approvals/detail/${document.value.approvalId}/content`
    );
    if (response.data && response.data.length > 0) {
      documentContent.value = response.data[0];
    }
  } catch (error) {
    console.error("Lấy nội dung tài liệu thất bại.", error);
  }
};

// Quay lại trang trước
const goBack = () => {
  router.push("/approval");
  emit("refresh-list");
};

// Định dạng ngày tháng
const formatDate = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  return `${date.getFullYear()} năm ${String(date.getMonth() + 1).padStart(2, "0")} tháng ${String(date.getDate()).padStart(2, "0")} ngày`;
};

// Định dạng số tiền
const formatAmount = (amount) => {
  if (!amount) return "₩0";
  return `₩${amount.toLocaleString()}`;
};

// Tính tổng số tiền
const calculateTotalAmount = (history) => {
  if (!history) return 0;
  return history.reduce((sum, item) => sum + item.quantity * item.salePrice, 0);
};

// Chuyển đổi trạng thái tài liệu
const getDocumentStatusText = (status) => {
  const statusMap = {
    DRAFT: "Lưu tạm",
    IN_PROGRESS: "Đang phê duyệt",
    APPROVED: "Đã phê duyệt",
    REJECTED: "Đã từ chối",
  };
  return statusMap[status] || status;
};

// Chuyển đổi trạng thái tài liệu sang class CSS
const getDocumentStatusClass = (status) => {
  const classMap = {
    DRAFT: "status-draft",
    IN_PROGRESS: "status-progress",
    APPROVED: "status-approved",
    REJECTED: "status-rejected",
  };
  return classMap[status] || "status-unknown";
};

// Khi component mount, tải dữ liệu
onMounted(async () => {
  console.log("ApprovalDetail mounted", props.document.approvalId);
  activeTab.value = "document"; // Luôn hiển thị tab tài liệu trước
  fetchApprovalLine();
  fetchDocumentContent();
  await fetchApprovalData();
});

// Tính tiêu đề cho phần lịch sử đơn hàng
const getHistorySectionTitle = () => {
  // Thêm log để debug
  console.log("document value:", document.value);
  console.log("approvalDocuments:", document.value?.approvalDocuments);
  console.log("categoryType:", document.value?.approvalDocuments?.categoryType);
  let categoryType = document.value?.categoryType;

  // Trả về tiêu đề khác nhau tùy theo loại phê duyệt
  if (!categoryType && document.value?.approvalDocuments?.categoryType) {
    categoryType = document.value.approvalDocuments.categoryType;
  }
  switch (categoryType) {
    case "ORDER":
      return "Lịch sử đặt hàng";
    case "RETURN":
      return "Lịch sử trả hàng";
    case "PURCHASE_ORDER":
      return "Lịch sử đặt mua";
    default:
      console.log("Trả về mặc định 'Lịch sử đặt hàng', categoryType:", categoryType);
      return "Lịch sử đặt hàng";
  }
};
</script>

<style scoped>
.approval-detail {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  background: white;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  font-size: 15px;
  padding: 16px;
}

/* Header */
.detail-header {
  background: white;
  padding: 12px 16px;
}

.header-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 2px solid #e9ecef;
}

.tab-navigation {
  display: flex;
  margin-bottom: 0;
  background: #fff;
  align-items: flex-end;
  height: 48px;
}

.tab-item {
  padding: 0 32px 0 0;
  height: 48px;
  display: flex;
  align-items: center;
  cursor: pointer;
  font-size: 16px;
  color: #6b7280;
  position: relative;
  background: #fff;
  transition: color 0.2s;
  /* left: 32px; */
}

.tab-item.active {
  color: #8b5cf6;
  font-weight: 700;
  padding-right: 32px;
}

.tab-item.active::after {
  content: "";
  display: block;
  position: absolute;
  left: -13px;
  right: 20px;
  bottom: -1.5px;
  height: 3px;
  background: #8b5cf6;
  border-radius: 2px 2px 0 0;
  z-index: 2;
}

.tab-item:hover {
  color: #8b5cf6;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.print-button,
.close-button {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border: 1px solid #dee2e6;
  background: white;
  color: #495057;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s ease;
}

.print-button:hover,
.close-button:hover {
  background: #f8f9fa;
  border-color: #adb5bd;
}

.print-button svg,
.close-button svg {
  width: 16px;
  height: 16px;
}

/* Content */
.detail-content {
  flex: 1;
  padding: 24px;
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
  background-color: white;
}

/* Notice */
.notice-section {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 12px 16px;
  margin-bottom: 16px;
  border-radius: 8px;
  font-size: 15px;
  font-weight: 500;
}
.notice-approve {
  background: #eaf1ff;
  color: #2563eb;
  border: 1.5px solid #2563eb;
}
.notice-coop {
  background: #f5f0ff;
  color: #8b5cf6;
  border: 1.5px solid #8b5cf6;
}
.notice-icon {
  font-size: 22px;
}

.notice-text {
  color: #1565c0;
  font-size: 14px;
  line-height: 1.5;
}

/* Document Title */
.document-title-section {
  text-align: center;
  margin-bottom: 32px;
  margin: 20px 16px 16px 16px;
}

.document-title {
  font-size: 20px;
  font-weight: 700;
  color: #212529;
  margin: 0 0 12px 0;
}

.status-badges {
  display: flex;
  justify-content: center;
  gap: 8px;
}

.status-badge {
  padding: 6px 12px;
  border-radius: 16px;
  font-size: 13px;
  font-weight: 500;
  margin-left: 8px;
}

.status-badge.status-draft {
  background-color: #e9ecef;
  color: #495057;
}
.status-badge.status-progress {
  background-color: #d1e7fd;
  color: #0c5460;
}
.status-badge.status-approved {
  background-color: #d4edda;
  color: #155724;
}
.status-badge.status-rejected {
  background-color: #f8d7da;
  color: #721c24;
}

/* Document Info */
.document-info {
  background: white;
  border-radius: 8px;
  padding: 12px 16px;
  margin-bottom: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f1f3f4;
}

.info-item:last-child {
  border-bottom: none;
}

.info-item label {
  font-weight: 500;
  color: #6c757d;
  font-size: 14px;
}

.info-item span {
  color: #212529;
  font-size: 14px;
}

.info-item .amount {
  color: #4066fa;
  font-weight: 600;
  font-size: 16px;
}

/* Order Section */
.order-section {
  background: white;
  border-radius: 8px;
  padding: 12px 16px;
  margin-bottom: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: #212529;
  margin: 0 0 12px 0;
}

.order-table-container {
  overflow-x: auto;
}

.order-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
}

.order-table th {
  padding: 8px;
  background: #f8f9fa;
  font-weight: 500;
  text-align: left;
  color: #495057;
  border-bottom: 1px solid #dee2e6;
}

.order-table td {
  padding: 8px;
  border-bottom: 1px solid #e9ecef;
  color: #212529;
}

.total-row {
  font-weight: bold;
}

.total-label {
  text-align: center;
}

.total-amount {
  color: #4066fa;
  font-size: 16px;
}

/* Notes Section */
.notes-section {
  background: white;
  border-radius: 8px;
  padding: 12px 16px;
  margin-bottom: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.notes-content {
  color: #495057;
  line-height: 1.6;
}

.notes-details {
  background: #f8f9fa;
  padding: 16px;
  border-radius: 6px;
  margin-top: 16px;
}

.notes-details ul {
  margin: 8px 0;
  padding-left: 20px;
}

.notes-details li {
  margin-bottom: 4px;
}

/* Attachments */
.attachments-section {
  background: white;
  border-radius: 8px;
  padding: 12px 16px;
  margin-bottom: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  margin-top: 32px;
}

.attachment-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.attachment-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: #f8f9fa;
  border-radius: 6px;
}

.file-icon {
  width: 32px;
  height: 32px;
  background: #4066fa;
  color: white;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.file-icon svg {
  width: 16px;
  height: 16px;
}

.file-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.file-name {
  font-size: 14px;
  color: #212529;
  font-weight: 500;
}

.file-size {
  font-size: 12px;
  color: #6c757d;
}

.download-button {
  background: none;
  border: none;
  color: #6c757d;
  cursor: pointer;
  padding: 8px;
  border-radius: 4px;
  transition: all 0.2s ease;
}

.download-button:hover {
  background: #e9ecef;
  color: #495057;
}

.download-button svg {
  width: 16px;
  height: 16px;
}

/* Action Section */
.action-section {
  background: white;
  border-top: 1px solid #e9ecef;
  padding: 20px 24px;
  display: flex;
  justify-content: center;
  gap: 16px;
}

.action-button {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 10px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  min-width: 60px;
  justify-content: center;
}

.reject-button {
  background: #dc3545;
  color: white;
}

.reject-button:hover {
  background: #c82333;
}

.approve-button {
  background: #28a745;
  color: white;
}

.approve-button:hover {
  background: #218838;
}

.action-button svg {
  width: 18px;
  height: 18px;
}

/* Responsive */
@media (max-width: 768px) {
  .detail-content {
    padding: 16px;
  }

  .info-grid {
    grid-template-columns: 1fr;
  }

  .header-actions {
    flex-direction: column;
    gap: 8px;
  }

  .action-section {
    flex-direction: column;
  }

  .action-button {
    width: 100%;
  }
}

.loading-state {
  text-align: center;
  padding: 24px;
  color: #6c757d;
}
</style>
