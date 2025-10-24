<template>
  <div class="approval-line-view">
    <!-- Content -->
    <div class="content-section">
      <!-- Title -->
      <div class="title-section">
        <!-- <h1 class="main-title">Luồng phê duyệt</h1> -->
        <!-- <h2 class="sub-title">Tiến trình phê duyệt</h2> -->
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="loading-section">
        <div class="loading-spinner"></div>
        <p>Đang tải thông tin luồng phê duyệt...</p>
      </div>

      <!-- Approval Progress Flow (người phê duyệt + người phối hợp) -->
      <div v-else-if="approvalSequence.length > 0" class="approval-flow">
        <!-- <h2 class="sub-title">Tiến trình phê duyệt</h2> -->
        <div class="flow-container">
          <ApprovalFlowItem
            v-for="(person, index) in approvalSequence"
            :key="person.id"
            :person="person"
            :isLast="index === approvalSequence.length - 1"
            :index="index"
            :flow="approvalSequence"
          />
        </div>
      </div>

      <!-- No Data State -->
      <div v-else class="no-data-section">
        <p>Không có thông tin luồng phê duyệt.</p>
      </div>

      <ApprovalPersonSection title="Người phê duyệt" :people="approvers" type="approver">
        <template #icon>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <circle cx="12" cy="12" r="10" />
          </svg>
        </template>
      </ApprovalPersonSection>
      <ApprovalPersonSection
        title="Người phối hợp"
        :people="collaborators"
        type="collaborator"
      >
        <template #icon>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
          </svg>
        </template>
      </ApprovalPersonSection>
      <ApprovalPersonSection
        title="Người tham khảo"
        :people="references"
        type="reference"
      >
        <template #icon>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
        </template>
      </ApprovalPersonSection>
      <ApprovalPersonSection
        title="Người nhận"
        :people="recipients"
        type="recipient"
      >
        <template #icon>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
          </svg>
        </template>
      </ApprovalPersonSection>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import api from "@/lib/api";
import ApprovalFlowItem from "./ApprovalFlowItem.vue";
import ApprovalPersonSection from "./ApprovalPersonSection.vue";

const props = defineProps({
  approvalId: {
    type: [String, Number],
    required: true,
  },
  approvalDetail: {
    type: Object,
    required: false,
    default: null,
  },
  activeTab: {
    type: String,
    default: "approvalLine",
  },
});

const emit = defineEmits(["tab-change", "close"]);

// Quản lý trạng thái
const loading = ref(true);
const error = ref(null);

// Dữ liệu luồng phê duyệt
const approvalLines = ref([]);

// Dữ liệu người phê duyệt, người phối hợp, người tham khảo, người nhận
const approvers = ref([]);
const collaborators = ref([]);
const references = ref([]);
const recipients = ref([]);

// Thứ tự phê duyệt (người phê duyệt + người phối hợp theo trình tự)
const approvalSequence = computed(() => {
  const sequence = approvalLines.value
    .filter((line) => line.type === "APPROVER" || line.type === "COOPERATOR")
    .map((line) => ({
      id: line.id,
      name: line.userName,
      department: line.departmentName,
      position: line.positionName,
      status: line.status,
      processedAt: line.processedAt,
      comment: line.opinion,
      commentTime: line.processedAt,
      readTime: line.checkedAt,
      type: line.type === "APPROVER" ? "approver" : "collaborator",
    }));

  // Trích xuất thông tin người soạn thảo từ approvalDetail/document
  if (props.approvalDetail) {
    sequence.unshift({
      id: props.approvalDetail.drafterId,
      name: props.approvalDetail.drafterName,
      department: props.approvalDetail.deptName,
      position: props.approvalDetail.positionName,
      status: "DRAFTED",
      processedAt: props.approvalDetail.createdAt,
      comment: "",
      commentTime: props.approvalDetail.createdAt,
      readTime: null,
      type: "drafter",
    });
  }
  return sequence;
});

// Lấy dữ liệu luồng phê duyệt từ API
const fetchApprovalLines = async () => {
  try {
    loading.value = true;
    error.value = null;
    console.log("approvalId:", props.approvalId); // Kiểm tra approvalId

    const response = await api.get(
      `/api/hq/approvals/detail/${props.approvalId}/lines`
    );
    console.log("Phản hồi API:", response.data); // Kiểm tra cấu trúc dữ liệu thực tế

    // Chỉ lưu mảng line
    approvalLines.value = response.data.line || [];

    // Phân loại dữ liệu theo loại
    approvers.value = approvalLines.value
      .filter((line) => line.type === "APPROVER")
      .map((line) => ({
        id: line.id,
        name: line.userName,
        department: line.departmentName,
        position: line.positionName,
        status: line.status,
        processedAt: line.processedAt,
        comment: line.opinion,
        commentTime: line.processedAt,
        readTime: line.checkedAt,
      }));

    collaborators.value = approvalLines.value
      .filter((line) => line.type === "COOPERATOR")
      .map((line) => ({
        id: line.id,
        name: line.userName,
        department: line.departmentName,
        position: line.positionName,
        status: line.status,
        comment: line.opinion,
        commentTime: line.processedAt,
        readTime: line.checkedAt,
      }));

    references.value = approvalLines.value
      .filter((line) => line.type === "REFERENCE")
      .map((line) => ({
        id: line.id,
        name: line.userName,
        department: line.departmentName,
        position: line.positionName,
        status: line.status,
        readTime: line.checkedAt,
      }));

    recipients.value = approvalLines.value
      .filter((line) => line.type === "RECIPIENT")
      .map((line) => ({
        id: line.id,
        name: line.userName,
        department: line.departmentName,
        position: line.positionName,
        status: line.status,
        readTime: line.checkedAt,
      }));
  } catch (err) {
    console.error("Không thể truy vấn dữ liệu luồng phê duyệt:", err);
    error.value =
      err.response?.data?.message || "Không thể tải dữ liệu luồng phê duyệt.";
  } finally {
    loading.value = false;
  }
};

// Tải dữ liệu khi component được mount
onMounted(() => {
  if (props.approvalId) {
    fetchApprovalLines();
  }
});

// Tải lại dữ liệu khi approvalId thay đổi
const watchApprovalId = () => {
  if (props.approvalId) {
    fetchApprovalLines();
  }
};

// Theo dõi sự thay đổi của approvalId
import { watch } from "vue";
watch(() => props.approvalId, watchApprovalId);

const getStatusIconClass = (status) => {
  switch (status) {
    case "completed":
      return "completed";
    case "pending":
      return "pending";
    case "expected":
      return "expected";
    default:
      return "default";
  }
};

const getStatusBadgeClass = (status) => {
  switch (status) {
    case "waiting":
      return "waiting";
    case "completed":
      return "completed";
    case "approved":
      return "approved";
    case "pending":
      return "pending";
    case "read":
      return "read";
    case "unread":
      return "unread";
    default:
      return "default";
  }
};

const getStatusText = (status) => {
  const statusMap = {
    waiting: "Đang chờ phối hợp",
    completed: "Đã phối hợp",
    read: "Đã xem",
    unread: "Chưa xem",
  };
  return statusMap[status] || status;
};

const getApproverStatusText = (status) => {
  const statusMap = {
    completed: "Đã phê duyệt",
    pending: "Đang chờ duyệt",
    approved: "Đã phê duyệt",
    rejected: "Từ chối",
  };
  return statusMap[status] || status;
};

const formatDateTime = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${year}.${month}.${day} ${hours}:${minutes}`;
};
</script>

<style scoped>
.approval-line-view {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  background: white;
  min-height: 100vh;
}

/* Loading State */
.loading-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  text-align: center;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #6f42c1;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 16px;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

.no-data-section {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  text-align: center;
  color: #6c757d;
  font-size: 16px;
}

/* Header */
.header-section {
  background: white;
  /* border-bottom: 1px solid #e9ecef; */
  padding: 16px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.tab-navigation {
  display: flex;
  gap: 8px;
}

.tab-btn {
  padding: 8px 16px;
  border: 1px solid #dee2e6;
  background: white;
  color: #6c757d;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s ease;
}

.tab-btn.active {
  background: #6f42c1;
  color: white;
  border-color: #6f42c1;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.action-btn {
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

.action-btn:hover {
  background: #f8f9fa;
}

.action-btn svg {
  width: 16px;
  height: 16px;
}

/* Content */
.content-section {
  background-color: white;
  padding: 0 32px;
  max-width: 1000px;
  margin: 0 auto;
}

.title-section {
  margin-bottom: 40px;
}

.main-title {
  font-size: 24px;
  font-weight: 700;
  color: #212529;
  margin: 0 0 8px 0;
}

.sub-title {
  font-size: 16px;
  font-weight: 500;
  color: #6c757d;
  margin: 0;
}

/* Approval Flow */
.approval-flow {
  background: white;
  border-radius: 12px;
  padding: 32px;
  margin-bottom: 32px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.flow-container {
  display: flex;
  align-items: flex-start;
  justify-content: center;
  gap: 40px;
}

.flow-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1 1 0;
  min-width: 120px;
  position: relative;
}

.status-icon {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 12px;
  background: #6c757d; /* Màu xám mặc định */
}

.status-icon.completed {
  background: #28a745;
  color: white;
}

.status-icon.pending {
  background: #007bff;
  color: white;
}

.status-icon.expected {
  background: #6c757d; /* Màu xám khi trạng thái là dự kiến */
  color: white;
}

.status-icon svg {
  width: 24px;
  height: 24px;
}

.person-info {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 110px;
  justify-content: flex-start;
}

.person-name {
  font-size: 17px;
  font-weight: 700;
  color: #212529;
  margin-bottom: 2px;
}

.person-position,
.person-department {
  font-size: 15px;
  color: #6c757d;
  margin-bottom: 2px;
}

.process-time {
  font-size: 13px;
  color: #6c757d;
  margin-top: 8px;
}

.connection-line {
  position: absolute;
  top: 50%;
  left: 100%;
  width: 40px;
  height: 2px;
  background: #dee2e6;
  transform: translateY(-50%);
  z-index: 1;
}

/* Sections */
.section-container {
  background: white;
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.section-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
}

.section-icon {
  width: 20px;
  height: 20px;
  color: #6c757d;
}

.section-title, .section-header h3 {
  font-size: 15px;
}

.person-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.person-item {
  border: 1px solid #e9ecef;
  border-radius: 8px;
  overflow: hidden;
}

.person-main {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
}

.person-icon {
  width: 20px;
  height: 20px;
  color: #6c757d;
  flex-shrink: 0;
}

.person-info {
  flex: 1;
}

.person-name-role {
  font-size: 16px;
  font-weight: 600;
  color: #212529;
  margin-bottom: 4px;
}

.person-department {
  font-size: 14px;
  color: #6c757d;
  margin-bottom: 2px;
}

.read-time {
  font-size: 12px;
  color: #6c757d;
}

.status-badge {
  padding: 6px 12px;
  border-radius: 16px;
  font-size: 12px;
  font-weight: 500;
  white-space: nowrap;
}

.status-badge.waiting {
  background: #fff3cd;
  color: #856404;
}

.status-badge.completed,
.status-badge.approved {
  background: #d4edda;
  color: #155724;
}

.status-badge.pending {
  background: #cce5ff;
  color: #0066cc;
}

.status-badge.read {
  background: #d1ecf1;
  color: #0c5460;
}

.status-badge.unread {
  background: #f8d7da;
  color: #721c24;
}

.person-comment {
  background: #f8f9fa;
  padding: 16px;
  border-top: 1px solid #e9ecef;
}

.comment-text {
  font-size: 14px;
  color: #495057;
  line-height: 1.5;
  margin-bottom: 8px;
}

.comment-time {
  font-size: 12px;
  color: #6c757d;
}

/* Responsive */
@media (max-width: 768px) {
  .content-section {
    padding: 16px;
  }

  .flow-container {
    flex-direction: column;
    gap: 24px;
  }

  .connection-line {
    display: none;
  }

  .person-main {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .status-badge {
    align-self: flex-start;
  }
}

.section-container, .detail-section {
  border-radius: 10px;
  padding: 16px;
  margin-bottom: 16px;
  font-size: 0.95em;
}

.flow-node-container {
  gap: 8px;
}

.flow-node {
  padding: 18px;
  width: 110px;
  height: 110px;
}

.node-avatar {
  width: 20px;
  height: 20px;
}

.node-label {
  font-size: 11px;
}

.node-title {
  font-size: 11px;
}

.node-subtitle {
  font-size: 10px;
}

.node-department {
  font-size: 9px;
}
</style>
