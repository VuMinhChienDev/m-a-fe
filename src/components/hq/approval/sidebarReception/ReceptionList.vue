<template>
  <div class="info-form">
    <ApprovalDetail
      v-if="isDetailViewMode"
      :document="selectedDocument"
      @close-detail="goBack"
    />
    <div v-else>
  <!-- Menu tab -->
      <div class="tab-container">
        <div class="tab-list">
          <button
            v-for="tab in tabs"
            :key="tab.value"
            :class="['tab-button', { active: activeTab === tab.value }]"
            @click="selectTab(tab.value)"
          >
            {{ tab.label }}
          </button>
        </div>
      </div>

  <!-- Khu vực tìm kiếm -->
      <div class="search-section">
        <div class="search-box">
          <svg
            class="search-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
          >
            <circle cx="11" cy="11" r="8"></circle>
            <path d="m21 21-4.35-4.35"></path>
          </svg>
          <input
            type="text"
            placeholder="Nhập tên người duyệt hoặc tiêu đề"
            v-model="searchQuery"
            @input="handleSearch"
          />
        </div>
      </div>

  <!-- Danh sách tài liệu -->
      <div class="document-list">
  <!-- Nhóm theo ngày -->
        <div
          v-for="group in groupedDocuments"
          :key="group.date"
          class="date-group"
        >
          <!-- Tiêu đề ngày -->
          <div class="date-header">
            <svg
              class="calendar-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
            >
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="16" y1="2" x2="16" y2="6"></line>
              <line x1="8" y1="2" x2="8" y2="6"></line>
              <line x1="3" y1="10" x2="21" y2="10"></line>
            </svg>
            <span class="date-text">{{ group.date }}</span>
          </div>

          <!-- Các thẻ tài liệu -->
          <div class="document-cards">
            <div
              v-for="document in group.documents"
              :key="document.approvalId"
              class="document-card"
              @click="openDocument(document)"
            >
              <!-- Bên trái: Icon và thông tin tài liệu -->
              <div class="document-info">
                <div
                  class="document-icon"
                  :class="getDocumentTypeClass(document.code)"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path
                      d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"
                    ></path>
                    <polyline points="14,2 14,8 20,8"></polyline>
                    <line x1="16" y1="13" x2="8" y2="13"></line>
                    <line x1="16" y1="17" x2="8" y2="17"></line>
                  </svg>
                </div>

                <div class="document-details">
                  <h3 class="document-title">{{ document.title }}</h3>
                  <div class="document-meta">
                    <span class="document-type">{{
                      getDocumentTypeText(document.code)
                    }}</span>
                    <span class="document-author"
                      >{{ document.drafterName }} /
                      {{ document.positionName }}</span
                    >
                    <span class="document-date">{{
                      formatDateTime(document.createdAt)
                    }}</span>
                    <span v-if="document.amount" class="document-amount">{{
                      formatAmount(document.amount)
                    }}</span>
                  </div>
                </div>
              </div>

              <!-- Bên phải: Nút thao tác -->
              <div class="document-actions">
                <button
                  v-if="canApprove(document)"
                  class="action-btn approve-btn"
                  @click.stop="approveDocument(document)"
                >
                  Phê duyệt
                </button>
                <button
                  v-else-if="canCooperate(document)"
                  class="action-btn cooperate-btn"
                  @click.stop="cooperateDocument(document)"
                >
                  Phối hợp
                </button>
                <button
                  v-else-if="canEdit(document)"
                  class="action-btn edit-btn"
                  @click.stop="editDocument(document)"
                >
                  Chỉnh sửa
                </button>
                <button
                  v-else-if="!(canApprove(document) || canCooperate(document))"
                  class="action-btn detail-btn"
                  @click.stop="viewDocument(document)"
                >
                  Xem chi tiết
                </button>
              </div>
            </div>
          </div>
        </div>

  <!-- Trạng thái rỗng -->
        <div v-if="filteredDocuments.length === 0" class="empty-state">
          <div class="empty-icon">📄</div>
          <h3>Không có tài liệu nhận</h3>
          <p>{{ getEmptyMessage() }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from "vue";
import { useRouter } from "vue-router";
import ApprovalDetail from "@/components/hq/approval/Detail/ApprovalDetail.vue";
import { useAuthStore } from "@/stores/auth";
import { useToast } from "@/composables/useToast";

const toast = useToast();

const emit = defineEmits([
  "tab-change",
  "document-click",
  "document-view",
  "document-approve",
  "document-edit",
]);

const props = defineProps({
  approvalList: {
    type: Array,
    required: true,
  },
  activeTab: { type: String, required: true },
});

const auth = useAuthStore();
const router = useRouter();

// Dữ liệu phản ứng
const localActiveTab = ref(props.activeTab);
const activeTab = computed(() => localActiveTab.value);
const searchQuery = ref("");

// Quản lý trạng thái chế độ xem chi tiết
const isDetailViewMode = ref(false);
const selectedDocument = ref(null);

// Cấu hình tab (dành cho tài liệu nhận)
const tabs = [
  { label: "Tất cả", value: "Tất cả" },
  { label: "Đang phê duyệt", value: "Đang phê duyệt" },
  { label: "Đã phê duyệt", value: "Đã phê duyệt" },
  { label: "Bị từ chối", value: "Bị từ chối" },
];

// Mapping trạng thái
const statusMap = {
  IN_PROGRESS: "Đang phê duyệt",
  APPROVED: "Đã phê duyệt",
  REJECTED: "Bị từ chối",
};

// Danh sách tài liệu đã lọc
const filteredDocuments = computed(() => {
  let filtered = [...(props.approvalList || [])];

  // Lọc theo tab
  if (activeTab.value !== "Tất cả") {
    const statusKey = Object.keys(statusMap).find(
      (key) => statusMap[key] === activeTab.value
    );
    filtered = filtered.filter((doc) => doc.status === statusKey);
  }

  // Lọc theo tìm kiếm
  if (searchQuery.value.trim()) {
    const query = searchQuery.value.toLowerCase();
    filtered = filtered.filter(
      (doc) =>
        doc.title?.toLowerCase().includes(query) ||
        doc.drafterName?.toLowerCase().includes(query) ||
        doc.deptName?.toLowerCase().includes(query) ||
  // Có thể tìm kiếm theo tên người duyệt
        doc.lines?.some((line) =>
          line.approverName?.toLowerCase().includes(query)
        )
    );
  }

  return filtered;
});

// Nhóm tài liệu theo ngày
const groupedDocuments = computed(() => {
  const groups = {};

  filteredDocuments.value.forEach((doc) => {
    const date = new Date(doc.createdAt);
    const dateKey = `${date.getFullYear()}.${String(
      date.getMonth() + 1
    ).padStart(2, "0")}.${String(date.getDate()).padStart(2, "0")} ${getWeekday(
      date
    )}`;

    if (!groups[dateKey]) {
      groups[dateKey] = {
        date: dateKey,
        documents: [],
      };
    }
    groups[dateKey].documents.push(doc);
  });

  // Sắp xếp theo ngày (mới nhất trước)
  return Object.values(groups).sort((a, b) => {
    const dateA = new Date(a.date.split(" ")[0].replace(/\./g, "-"));
    const dateB = new Date(b.date.split(" ")[0].replace(/\./g, "-"));
    return dateB - dateA;
  });
});

// Các phương thức
const selectTab = (tabValue) => {
  // Chỉ thay đổi trạng thái cục bộ, không gửi sự kiện lên component cha
  localActiveTab.value = tabValue;
};

const handleSearch = () => {
  // Logic tìm kiếm được xử lý trong computed
};

const openDocument = (document) => {
  emit("document-click", document);
};

const viewDocument = (document) => {
  router.push(`/approval/${document.approvalId}`);
};

const approveDocument = (document) => {
  router.push(`/approval/${document.approvalId}`);
};

const cooperateDocument = (document) => {
  router.push(`/approval/${document.approvalId}`);
};

const editDocument = (document) => {
  const id = document.approvalId || document.id || document.documentId;
  if (!id) {
    toast.warning("Không tìm thấy approvalId!");
    return;
  }
  router.push({
    name: "approval-register",
    params: { approvalId: id },
  });
};

const canApprove = (document) => {
  // Người dùng hiện tại là 'APPROVER' trong dòng phê duyệt và trạng thái là 'WAITING'
  return document.lines?.some(
    (line) =>
      line.id === auth.userId &&
      line.type === "APPROVER" &&
      line.status === "WAITING"
  );
};

const canCooperate = (document) => {
  // Người dùng hiện tại là 'COOPERATOR' trong dòng phối hợp và trạng thái là 'WAITING'
  return document.lines?.some(
    (line) =>
      line.id === auth.userId &&
      line.type === "COOPERATOR" &&
      line.status === "WAITING"
  );
};

const canEdit = (document) => {
  // Trường hợp là trạng thái lưu nháp hoặc người soạn thảo là chính người dùng (thực tế cần so sánh với thông tin người dùng hiện tại)
  return document.status === "DRAFT";
};

const getDocumentTypeClass = (code) => {
  if (code?.startsWith("APP")) return "type-approval";
  if (code?.startsWith("APR")) return "type-request";
  if (code?.startsWith("RPT")) return "type-report";
  return "type-default";
};

const getDocumentTypeText = (code) => {
  if (code?.startsWith("APP")) return "Tài liệu phê duyệt";
  if (code?.startsWith("APR")) return "Phiếu yêu cầu";
  if (code?.startsWith("RPT")) return "Báo cáo";
  return "Tài liệu";
};

const getWeekday = (date) => {
  const weekdays = [
    "Chủ nhật",
    "Thứ hai",
    "Thứ ba",
    "Thứ tư",
    "Thứ năm",
    "Thứ sáu",
    "Thứ bảy",
  ];
  return weekdays[date.getDay()];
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

const formatAmount = (amount) => {
  if (!amount) return "";
  return `₩${amount.toLocaleString()}`;
};

const getEmptyMessage = () => {
  switch (activeTab.value) {
    case "Đang phê duyệt":
      return "Không có tài liệu đang trong quá trình phê duyệt.";
    case "Đã phê duyệt":
      return "Không có tài liệu đã được phê duyệt.";
    case "Bị từ chối":
      return "Không có tài liệu bị từ chối.";
    default:
      return "Không có tài liệu phê duyệt nào được nhận.";
  }
};

const goBack = () => {
  router.back();
};

// Khi props.activeTab thay đổi, cập nhật localActiveTab
watch(
  () => props.activeTab,
  (newTab) => {
    localActiveTab.value = newTab;
  }
);
</script>

<style scoped>
.info-form {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  background: white;
  border-radius: 0 0 12px 12px;
  overflow: hidden;
}

/* Menu tab */
.tab-container {
  border-bottom: 1px solid #e9ecef;
  background: #f8f9fa;
}

.tab-list {
  display: flex;
  padding: 0 24px;
  background-color: white;
}

.tab-button {
  padding: 8px 25px;
  border: none;
  background: none;
  cursor: pointer;
  font-size: 15px;
  font-weight: 500;
  color: #6c757d;
  border-bottom: 1px solid transparent;
  transition: all 0.2s ease;
}

.tab-button:hover {
  color: #495057;
}

.tab-button.active {
  color: #4066fa;
  border-bottom-color: #4066fa;
  border-bottom: 2px solid #1976d2;
  background: none;
}

/* Khu vực tìm kiếm */
.search-section {
  padding: 20px 24px;
  display: flex;
  justify-content: flex-end;
}

.search-box {
  display: flex;
  align-items: center;
  background: #f8f9fa;
  border-radius: 24px;
  padding: 8px 16px;
  width: 320px;
  gap: 8px;
}

.search-icon {
  width: 16px;
  height: 16px;
  color: #969696;
}

.search-box input {
  flex: 1;
  border: none;
  background: none;
  outline: none;
  font-size: 14px;
  color: #495057;
}

.search-box input::placeholder {
  color: #969696;
}

/* Danh sách tài liệu */
.document-list {
  padding: 0 80px;
}

.date-group {
  margin-bottom: 32px;
}

.date-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
  color: #6c757d;
}

.calendar-icon {
  width: 16px;
  height: 16px;
}

.date-text {
  font-weight: 500;
  font-size: 14px;
}

.document-cards {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.document-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px;
  border: 1px solid #e9ecef;
  border-radius: 12px;
  background: white;
  cursor: pointer;
  transition: all 0.2s ease;
}

.document-card:hover {
  border-color: #4066fa;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.document-info {
  display: flex;
  align-items: center;
  gap: 16px;
  flex: 1;
}

.document-icon {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.document-icon.type-approval {
  background: #e3f2fd;
  color: #1976d2;
}

.document-icon.type-request {
  background: #fff3e0;
  color: #f57c00;
}

.document-icon.type-report {
  background: #f3e5f5;
  color: #7b1fa2;
}

.document-icon svg {
  width: 20px;
  height: 20px;
}

.document-details {
  flex: 1;
}

.document-title {
  margin: 0 0 8px 0;
  font-size: 16px;
  font-weight: 600;
  color: #212529;
}

.document-meta {
  display: flex;
  gap: 16px;
  font-size: 13px;
  color: #6c757d;
}

.document-type {
  font-weight: 500;
  color: #4066fa;
}

.document-actions {
  display: flex;
  gap: 8px;
}

.action-btn {
  padding: 8px 16px;
  border: none;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.approve-btn {
  background: #4066fa;
  color: white;
}

.approve-btn:hover {
  background: #3551d1;
}

.cooperate-btn {
  background: #28a745;
  color: white;
}

.cooperate-btn:hover {
  background: #218838;
}

.edit-btn {
  background: #28a745;
  color: white;
}

.edit-btn:hover {
  background: #218838;
}

.detail-btn {
  background: #f8f9fa;
  color: #495057;
  border: 1px solid #dee2e6;
}

.detail-btn:hover {
  background: #e9ecef;
}

/* Trạng thái rỗng */
.empty-state {
  text-align: center;
  padding: 80px 24px;
  color: #6c757d;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.empty-state h3 {
  margin: 0 0 8px 0;
  font-size: 18px;
  font-weight: 600;
  color: #495057;
}

.empty-state p {
  margin: 0;
  font-size: 14px;
}
</style>
