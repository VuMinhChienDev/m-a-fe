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
        <!-- Các nút hành động trên header -->
        <div class="header-actions">
          <button
            v-if="canEditDocument"
            class="edit-button"
            @click="showEditConfirmModal = true"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path
                d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"
              ></path>
              <path
                d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"
              ></path>
            </svg>
            Chỉnh sửa
          </button>
          <button
            v-if="canResubmitDocument"
            class="resubmit-button"
            @click="showResubmitModal = true"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path
                d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"
              ></path>
              <path d="M21 3v5h-5"></path>
              <path
                d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"
              ></path>
              <path d="M3 21v-5h5"></path>
            </svg>
            Tạo lại
          </button>
          <button
            v-if="canPrintDocument"
            class="print-button"
            @click="showPdfModal = true"
          >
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
                  props.document?.totalAmount ??
                    calculateTotalAmount(
                      documentContent?.history || document.history
                    )
                )
              }}</span>
            </div>
          </div>
        </div>

        <!-- Bảng lịch sử đơn hàng -->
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
                  <th>STT</th>
                  <th>Tên sản phẩm</th>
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
                      props.document?.totalAmount ??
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
              <div class="file-icon">📄</div>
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

    <!-- Nội dung tab quy trình phê duyệt -->
    <div v-if="activeTab === 'approvalLine'" class="detail-content">
      <ApprovalLineDetail
        :approval-id="document.approvalId"
        :approval-detail="document"
      />
    </div>

    <!-- Các nút hành động phê duyệt (chỉ hiển thị khi đến lượt người dùng hiện tại) -->
    <ApprovalActionButtons
      v-if="isCurrentUserTurn"
      :document="document"
      @refresh-list="$emit('refresh-list')"
      @close-detail="goBack"
    />

    <!-- Modal PDF -->
    <ApprovalPdfModal
      v-if="showPdfModal"
      :approval-id="document.approvalId"
      :is-visible="showPdfModal"
      @close="showPdfModal = false"
    />

    <!-- Modal xác nhận chỉnh sửa -->
    <div
      v-if="showEditConfirmModal"
      class="modal-overlay"
      @click="closeEditConfirmModal"
    >
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>Chỉnh sửa tài liệu</h3>
        </div>
        <div class="modal-body">
          <p>Bạn có muốn chỉnh sửa tài liệu này không?</p>
          <p class="modal-description">
            Khi nhấn nút chỉnh sửa, tài liệu sẽ chuyển sang trạng thái lưu tạm.<br />
            Bạn có thể chỉnh sửa trong tab Lưu tạm.
          </p>
        </div>
        <div class="modal-footer">
          <button class="modal-btn cancel-btn" @click="closeEditConfirmModal">
            Hủy bỏ
          </button>
          <button class="modal-btn confirm-btn" @click="confirmEditDocument">
            Chỉnh sửa
          </button>
        </div>
      </div>
    </div>

    <!-- Modal tạo lại -->
    <ApprovalEdit
      v-if="showResubmitModal"
      :approvalId="document.approvalId"
      :type="
        document.categoryType ||
        document.approvalDocuments?.categoryType ||
        'ORDER'
      "
      :initialData="document"
      :isEditMode="true"
      :isResubmitMode="true"
      @close="closeResubmitModal"
      @approval-submitted="handleResubmitSuccess"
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
import { useToast } from "@/composables/useToast";
import ApprovalPdfModal from "@/views/hq/approval/pdf/ApprovalPdfModal.vue";
import ApprovalEdit from "../ApprovalEdit.vue";

const router = useRouter();
const authStore = useAuthStore();
const toast = useToast();

const showPdfModal = ref(false);
const showEditConfirmModal = ref(false);
const showResubmitModal = ref(false);

// Trạng thái lựa chọn tab (tài liệu phê duyệt/quy trình phê duyệt)
const activeTab = ref("document"); // 'document' or 'approvalLine'

const emit = defineEmits(["close-detail", "approve", "reject", "refresh-list"]);

const props = defineProps({
  document: {
    type: Object,
    required: true,
  },
  approvalId: {
    type: [String, Number],
    required: false,
  },
  isCurrentUserTurn: {
    type: Boolean,
    default: null, // null thì tính toán bên trong, có giá trị thì sử dụng giá trị đó
  },
  currentUserId: {
    type: [String, Number],
    required: true,
  },
});

// Thông tin quy trình phê duyệt và nội dung chi tiết tài liệu
const approvalLine = ref(null);
const documentContent = ref(null);

// Thông tin người dùng hiện tại
const currentUserName = computed(() => authStore.userName);
const currentUserDutyName = computed(() => authStore.dutyName);

// Kiểm tra xem người dùng hiện tại có phải là APPROVER/COOPERATOR + WAITING trong quy trình phê duyệt không
const currentUserLine = computed(() => {
  if (!props.document?.lines || !props.currentUserId) return null;
  return props.document.lines.find(
    (line) =>
      String(line.id) === String(props.currentUserId) &&
      (line.type === "APPROVER" || line.type === "COOPERATOR") &&
      line.status === "WAITING"
  );
});

// Hiển thị thông báo và nút
const isCurrentUserTurn = computed(() => {
  if (!props.document?.lines || !props.currentUserId) return false;
  return props.document.lines.find(
    (line) =>
      String(line.id) === String(props.currentUserId) &&
      (line.type === "APPROVER" || line.type === "COOPERATOR") &&
      line.status === "WAITING"
  );
});

// Thông tin thông báo
const noticeInfo = computed(() => {
  if (!currentUserLine.value) return null;
  const typeText = currentUserLine.value.type === "APPROVER" ? "phê duyệt" : "phối hợp";
  return {
    line: currentUserLine.value,
    typeText,
  };
});

// Lấy thông tin quy trình phê duyệt
const fetchApprovalLine = async () => {
  if (!props.document?.approvalId) return;
  try {
    const response = await api.get(
      `/api/hq/approvals/detail/${props.document.approvalId}/lines`
    );
    approvalLine.value = response.data;
  } catch (error) {
    console.error("Không thể tải thông tin quy trình phê duyệt.", error);
  }
};

// Lấy nội dung chi tiết tài liệu
const fetchDocumentContent = async () => {
  if (!props.document?.approvalId) return;
  try {
    const response = await api.get(
      `/api/hq/approvals/detail/${props.document.approvalId}/content`
    );
    if (response.data && response.data.length > 0) {
      documentContent.value = response.data[0];
    }
  } catch (error) {
    console.error("Không thể tải nội dung tài liệu.", error);
  }
};

// Quay lại (chuyển đến danh sách)
const goBack = () => {
  emit("refresh-list");
  router.push("/approval?tab=tất cả"); // Luôn chuyển đến tab 'tất cả' trong danh sách phê duyệt
};

// Định dạng ngày tháng
const formatDate = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
    2,
    "0"
  )}-${String(date.getDate()).padStart(2, "0")}`;
};

// Định dạng tiền
const formatAmount = (amount) => {
  if (!amount) return "0đ";
  return `${amount.toLocaleString()}đ`;
};

// Tính tổng tiền
const calculateTotalAmount = (history) => {
  if (!history) return 0;
  return history.reduce((sum, item) => sum + item.quantity * item.salePrice, 0);
};

// Chuyển đổi trạng thái tài liệu thành văn bản
const getDocumentStatusText = (status) => {
  const statusMap = {
    DRAFT: "Lưu tạm",
    IN_PROGRESS: "Đang phê duyệt",
    APPROVED: "Đã phê duyệt",
    REJECTED: "Đã từ chối",
  };
  return statusMap[status] || status;
};

// Chuyển đổi trạng thái tài liệu thành lớp CSS
const getDocumentStatusClass = (status) => {
  const classMap = {
    DRAFT: "status-draft",
    IN_PROGRESS: "status-progress",
    APPROVED: "status-approved",
    REJECTED: "status-rejected",
  };
  return classMap[status] || "status-unknown";
};

// Tải dữ liệu khi component được mount
onMounted(async () => {
  console.log("ApprovalDetail mounted", props.document.approvalId);
  activeTab.value = "document"; // Luôn hiển thị tab tài liệu trước
  fetchApprovalLine();
  fetchDocumentContent();
});

// Tính tiêu đề cho phần lịch sử đơn hàng
const getHistorySectionTitle = () => {
  // Thêm log để debug
  console.log("document props:", props.document);
  console.log("approvalDocuments:", props.document?.approvalDocuments);
  console.log("categoryType:", props.document?.approvalDocuments?.categoryType);
  let categoryType = props.document?.categoryType;

  // Trả về tiêu đề khác nhau theo loại phê duyệt
  if (!categoryType && props.document?.approvalDocuments?.categoryType) {
    categoryType = props.document.approvalDocuments.categoryType;
  }
  switch (categoryType) {
    case "ORDER":
      return "Chi tiết đơn hàng";
    case "RETURN":
      return "Chi tiết trả hàng";
    case "PURCHASE_ORDER":
      return "Chi tiết đặt hàng";
    default:
      console.log("Trả về giá trị mặc định 'Chi tiết đơn hàng', categoryType:", categoryType);
      return "Chi tiết đơn hàng";
  }
};

// Điều kiện hiển thị nút in tài liệu phê duyệt
const canPrintDocument = computed(() => {
  if (!props.document) return false;
  return (
    props.document.status === "APPROVED" || props.document.status === "REJECTED"
  );
});

// Điều kiện hiển thị nút chỉnh sửa tài liệu
const canEditDocument = computed(() => {
  console.log("=== Debug canEditDocument ===");
  console.log("document:", props.document);
  console.log("document.status:", props.document?.status);
  console.log("document.drafterId:", props.document?.drafterId);
  console.log("props.currentUserId:", props.currentUserId);
  console.log("document.lines:", props.document?.lines);

  if (!props.document) {
    console.log("❌ Không có tài liệu");
    return false;
  }

  // Chỉ khi đang trong trạng thái phê duyệt
  if (props.document.status !== "IN_PROGRESS") {
    console.log("❌ Trạng thái không phải IN_PROGRESS:", props.document.status);
    return false;
  }

  // Kiểm tra người dùng hiện tại có phải là người tạo không
  if (String(props.document.drafterId) !== String(props.currentUserId)) {
    console.log(
      "❌ Không phải người tạo - drafterId:",
      props.document.drafterId,
      "currentUserId:",
      props.currentUserId
    );
    return false;
  }

  // Kiểm tra xem người phê duyệt/phối hợp đầu tiên có ở trạng thái WAITING không
  const firstLine = props.document.lines?.find(
    (line) => line.type === "APPROVER" || line.type === "COOPERATOR"
  );
  console.log("Người phê duyệt/phối hợp đầu tiên:", firstLine);

  if (!firstLine) {
    console.log("❌ Không tìm thấy người phê duyệt/phối hợp đầu tiên");
    return false;
  }

  const isWaiting = firstLine.status === "WAITING";
  console.log(
    "Trạng thái người phê duyệt/phối hợp đầu tiên:",
    firstLine.status,
    "Có phải WAITING?",
    isWaiting
  );

  if (isWaiting) {
    console.log("✅ Đủ điều kiện hiển thị nút chỉnh sửa!");
  } else {
    console.log("❌ Người phê duyệt/phối hợp đầu tiên không ở trạng thái WAITING");
  }

  return isWaiting;
});

// Điều kiện hiển thị nút tạo lại
const canResubmitDocument = computed(() => {
  if (!props.document) return false;
  return props.document.status === "REJECTED";
});

// Xử lý modal xác nhận chỉnh sửa
const closeEditConfirmModal = () => {
  showEditConfirmModal.value = false;
};

const confirmEditDocument = async () => {
  if (!props.document) return;

  try {
    // Chuyển trạng thái tài liệu thành lưu tạm
    await api.patch(
      `/api/hq/approvals/${props.document.approvalId}/draft`,
      {
        isRequested: false,
      },
      {
        headers: { "Content-Type": "application/json" },
      }
    );

    toast.success("Tài liệu đã chuyển sang trạng thái lưu tạm.");

    // Chuyển đến tab lưu tạm
    router.push("/approval?tab=lưu tạm");

    closeEditConfirmModal();
  } catch (error) {
    console.error("Không thể thay đổi trạng thái tài liệu:", error);
    toast.error("Không thể thay đổi trạng thái tài liệu.");
  }
};

// Xử lý modal nộp lại
const closeResubmitModal = () => {
  showResubmitModal.value = false;
};

const handleResubmitSuccess = () => {
  closeResubmitModal();
  toast.success("Nộp lại tài liệu đã hoàn tất.");
  emit("refresh-list");
  router.push("/approval");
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
  color: #3453c7;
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
  background: #3453c7;
  border-radius: 2px 2px 0 0;
  z-index: 2;
}

.tab-item:hover {
  color: #3453c7;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.edit-button,
.print-button,
.close-button {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.edit-button {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: #f8f9fa;
  color: #495057;
  border: 1px solid #dee2e6;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.edit-button:hover {
  background: #e9ecef;
  color: #212529;
}

.edit-button svg {
  width: 16px;
  height: 16px;
}

.resubmit-button {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: #4066fa;
  color: white;
  border: 1px solid #4066fa;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.resubmit-button:hover {
  background: #3056e0;
  border-color: #3056e0;
}

.resubmit-button svg {
  width: 16px;
  height: 16px;
}

.print-button {
  background: #667eea;
  color: white;
}

.print-button:hover {
  background: #5a67d8;
}

.close-button {
  background: #f8f9fa;
  color: #6c757d;
  border: 1px solid #dee2e6;
}

.close-button:hover {
  background: #e9ecef;
  color: #495057;
}

.edit-button svg,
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
  width: 48px;
  height: 48px;
  /* background: #4066fa; */
  color: white;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
}

.file-icon svg {
  width: 30px;
  height: 30px;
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

/* Kiểu cho modal xác nhận chỉnh sửa */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  border-radius: 12px;
  width: 400px;
  max-width: 90vw;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1),
    0 10px 10px -5px rgba(0, 0, 0, 0.04);
}

.modal-header {
  padding: 24px 24px 0 24px;
  border-bottom: 1px solid #e9ecef;
}

.modal-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #212529;
}

.modal-body {
  padding: 20px 24px;
}

.modal-body p {
  margin: 0 0 12px 0;
  font-size: 14px;
  color: #495057;
  line-height: 1.5;
}

.modal-description {
  font-size: 13px !important;
  color: #6c757d !important;
  background: #f8f9fa;
  padding: 12px;
  border-radius: 6px;
  border-left: 4px solid #667eea;
}

.modal-footer {
  padding: 0 24px 24px 24px;
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

.modal-btn {
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.cancel-btn {
  background: #f8f9fa;
  color: #6c757d;
  border: 1px solid #dee2e6;
}

.cancel-btn:hover {
  background: #e9ecef;
  color: #495057;
}

.confirm-btn {
  background: #667eea;
  color: white;
}

.confirm-btn:hover {
  background: #5a67d8;
}
</style>
