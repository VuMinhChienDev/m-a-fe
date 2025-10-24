<template>
  <div class="info-form">
    <!-- ApprovalDetail modal đã bị xóa -->
    <!-- Danh sách tài liệu và tab luôn được render -->
    <div>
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
            placeholder="Nhập tên người phê duyệt hoặc tiêu đề"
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
              <!-- Trái: Biểu tượng tài liệu và thông tin -->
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
                      getDocumentTypeLabel(
                        document.categoryType ||
                          document.approvalDocuments?.categoryType
                      )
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

              <!-- Phải: Nút hành động -->
              <div class="document-actions">
                <button
                  v-if="canApprove(document)"
                  class="action-btn approve-btn"
                  @click.stop="approveDocument(document)"
                >
                  Phê duyệt
                </button>
                <button
                  v-else-if="canCollaborate(document)"
                  class="action-btn collaborate-btn"
                  @click.stop="collaborateDocument(document)"
                >
                  Hỗ trợ
                </button>
                <button
                  v-else-if="canEdit(document)"
                  class="action-btn edit-btn"
                  @click.stop="editDocument(document)"
                >
                  Chỉnh sửa
                </button>
                <button
                  v-else
                  class="action-btn detail-btn"
                  @click.stop="
                    () => {
                      console.log('Nhấn xem chi tiết!');
                      viewDocument(document);
                    }
                  "
                >
                  Xem chi tiết
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Trạng thái trống -->
        <div v-if="filteredDocuments.length === 0" class="empty-state">
          <div class="empty-icon">📄</div>
          <h3>Không có tài liệu phê duyệt</h3>
          <p>{{ getEmptyMessage() }}</p>
        </div>
      </div>
    </div>

    <!-- Modal chỉnh sửa phê duyệt -->
    <ApprovalEdit
      v-if="showEditModal"
      :approvalId="editDocumentId"
      :type="editDocumentType"
      :initialData="editDocumentData"
      :isEditMode="true"
      @close="closeEditModal"
      @approval-submitted="handleApprovalSubmitted"
    />
  </div>
</template>

<script setup>
import { ref, computed, watch } from "vue";
import { useRouter } from "vue-router";
import ApprovalEdit from "./ApprovalEdit.vue";

const emit = defineEmits([
  "tab-change",
  "document-click",
  "document-view",
  "document-approve",
  "document-edit",
  "edit-document",
  "document-reject",
  "refresh-list",
  "select-menu",
]);

const props = defineProps({
  approvalList: {
    type: Array,
    required: true,
  },
  activeTab: { type: String, required: true },
});

// Dữ liệu phản ứng
const localActiveTab = ref(props.activeTab);
const activeTab = computed(() => localActiveTab.value);
const searchQuery = ref("");

// Quản lý trạng thái modal
const showEditModal = ref(false);
const editDocumentData = ref(null);
const editDocumentType = ref("ORDER");
const editDocumentId = ref(null);

// Cấu hình tab
const tabs = [
  { label: "Tất cả", value: "Tất cả" },
  { label: "Lưu tạm", value: "Lưu tạm" },
  { label: "Đang phê duyệt", value: "Đang phê duyệt" },
  { label: "Phê duyệt hoàn tất", value: "Phê duyệt hoàn tất" },
  { label: "Bị từ chối", value: "Bị từ chối" },
];

// Ánh xạ trạng thái
const statusMap = {
  DRAFT: "Lưu tạm",
  IN_PROGRESS: "Đang phê duyệt",
  APPROVED: "Phê duyệt hoàn tất",
  REJECTED: "Bị từ chối",
};

// Tài liệu được lọc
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
        // Tìm kiếm theo tên người phê duyệt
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

// Phương thức
const selectTab = (tabValue) => {
  // Chỉ cập nhật trạng thái cục bộ mà không phát sự kiện đến component cha
  localActiveTab.value = tabValue;

  // Phát sự kiện để chọn menu trên thanh bên
  const menuMapping = {
    "Tất cả": "Nộp-Tất cả",
    "Lưu tạm": "Lưu tạm",
    "Đang phê duyệt": "Đang phê duyệt",
    "Phê duyệt hoàn tất": "Phê duyệt hoàn tất",
    "Bị từ chối": "Bị từ chối",
  };

  const menuToSelect = menuMapping[tabValue];
  if (menuToSelect) {
    emit("select-menu", menuToSelect);
  }
};

const handleSearch = () => {
  // Logic tìm kiếm được xử lý trong computed
};

const router = useRouter();
const openDocument = (document) => {
  if (document && document.approvalId) {
    router.push(`/approval/${document.approvalId}`);
  } else {
    console.warn("Không có approvalId:", document);
  }
};

const viewDocument = (document) => {
  if (document && document.approvalId) {
    router.push(`/approval/${document.approvalId}`);
  } else {
    console.warn("Không có approvalId:", document);
  }
};

const approveDocument = (document) => {
  if (document && document.approvalId) {
    router.push(`/approval/${document.approvalId}`);
  } else {
    console.warn("Không có approvalId:", document);
  }
};

const collaborateDocument = (document) => {
  // emit("document-collaborate", document);
  // selectedDocument.value = document;
  // isDetailViewMode.value = true;
};

const editDocument = (document) => {
  console.log("Nhấn nút chỉnh sửa:", document);

  // Thiết lập dữ liệu tài liệu cần chỉnh sửa
  editDocumentData.value = {
    title: document.title,
    remarks: document.remarks,
    lines: document.lines || [],
    files: document.files || [],
    approvalDocuments: {
      documentIds: Array.isArray(document.approvalDocuments)
        ? document.approvalDocuments.map((doc) => doc.documentId)
        : document.approvalDocuments?.documentIds || [],
      categoryType: document.categoryType || document.type || "ORDER",
    },
    signUrl: document.signUrl || "",
  };

  // Thiết lập loại phê duyệt
  editDocumentType.value = document.categoryType || document.type || "ORDER";

  // Mở modal
  showEditModal.value = true;

  // Lưu approvalId của tài liệu cần chỉnh sửa
  editDocumentId.value = document.approvalId;
};

const closeEditModal = () => {
  showEditModal.value = false;
  editDocumentData.value = null;
  editDocumentType.value = "ORDER";
  editDocumentId.value = null;
};

const handleApprovalSubmitted = (data) => {
  console.log("Hoàn tất chỉnh sửa phê duyệt:", data);
  closeEditModal();
  // Phát sự kiện làm mới danh sách
  emit("refresh-list");
};

const canApprove = (document) => {
  // Không hiển thị nút phê duyệt trong tab chờ phê duyệt
  return false;
};

const canEdit = (document) => {
  // Hiển thị nút chỉnh sửa nếu tài liệu ở trạng thái lưu tạm (kể cả trong tab Tất cả)
  return document.status === "DRAFT";
};

const canCollaborate = (document) => {
  // Không hiển thị nút hỗ trợ trong tab chờ phê duyệt
  return false;
};

const getDocumentTypeClass = (code) => {
  if (code?.startsWith("APP")) return "type-approval";
  if (code?.startsWith("APR")) return "type-request";
  if (code?.startsWith("RPT")) return "type-report";
  return "type-default";
};

const getDocumentTypeLabel = (categoryType) => {
  switch (categoryType) {
    case "ORDER":
      return "Đơn hàng";
    case "RETURN":
      return "Trả hàng";
    case "PURCHASE_ORDER":
      return "Đặt hàng";
    default:
      return "Tài liệu phê duyệt";
  }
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
  return `₫${amount.toLocaleString("vi-VN")}`;
};

const getEmptyMessage = () => {
  switch (activeTab.value) {
    case "Lưu tạm":
      return "Không có tài liệu lưu tạm.";
    case "Đang phê duyệt":
      return "Không có tài liệu đang phê duyệt.";
    case "Phê duyệt hoàn tất":
      return "Không có tài liệu phê duyệt hoàn tất.";
    case "Bị từ chối":
      return "Không có tài liệu bị từ chối.";
    default:
      return "Không có tài liệu phê duyệt nào được đăng ký.";
  }
};

const handleDocumentApprove = (document) => {
  console.log("Tài liệu được phê duyệt:", document);
  // Phát sự kiện phê duyệt đến component cha
  emit("document-approve", document);
};

const handleDocumentReject = (data) => {
  console.log("Tài liệu bị từ chối:", data);
  // Phát sự kiện từ chối đến component cha
  emit("document-reject", data);
};

const handleRefreshList = () => {
  console.log("Yêu cầu làm mới danh sách");
  // Phát sự kiện làm mới danh sách đến component cha
  emit("refresh-list");
};

// Cập nhật localActiveTab khi props.activeTab thay đổi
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

/* 탭 메뉴 */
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
  font-size: 0.9rem;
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

/* 검색 영역 */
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

/* 문서 목록 */
.document-list {
  padding: 0 80px;
}

/* 날짜 그룹 */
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
  font-size: 14px;
  font-weight: 500;
}

/* 문서 카드 */
.document-cards {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.document-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px;
  background: white;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.document-card:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  border-color: #4066fa;
}

/* 문서 정보 */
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

.document-icon svg {
  width: 20px;
  height: 20px;
}

.type-approval {
  background: #e3f2fd;
  color: #1976d2;
}

.type-request {
  background: #fff8e1;
  color: #f57f17;
}

.type-report {
  background: #f3e5f5;
  color: #7b1fa2;
}

.type-default {
  background: #f5f5f5;
  color: #757575;
}

.document-details {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.document-title {
  font-size: 16px;
  font-weight: 600;
  color: #212529;
  margin: 0;
}

.document-meta {
  display: flex;
  gap: 12px;
  font-size: 14px;
  color: #6c757d;
}

.document-type {
  color: #4066fa;
  font-weight: 500;
}

.document-amount {
  color: #212529;
  font-weight: 600;
}

/* 액션 버튼 */
.document-actions {
  display: flex;
  gap: 8px;
}

.action-btn {
  padding: 8px 16px;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.approve-btn {
  background: #4066fa;
  color: white;
}

.approve-btn:hover {
  background: #3056e0;
}

.collaborate-btn {
  background: #ec4899;
  color: white;
}

.collaborate-btn:hover {
  background: #db2777;
}

.edit-btn {
  background: #ffeebd;
  color: #5c5c5c;
}

.edit-btn:hover {
  background: #ffe084;
}

.detail-btn {
  background: #f8f9fa;
  color: #495057;
  border: 1px solid #dee2e6;
}

.detail-btn:hover {
  background: #e9ecef;
}

/* 빈 상태 */
.empty-state {
  text-align: center;
  padding: 60px 20px;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.empty-state h3 {
  margin: 0 0 8px 0;
  color: #495057;
  font-size: 18px;
}

.empty-state p {
  margin: 0;
  color: #6c757d;
  font-size: 14px;
}

/* 반응형 */
@media (max-width: 768px) {
  .search-section {
    justify-content: stretch;
  }

  .search-box {
    width: 100%;
  }

  .document-card {
    flex-direction: column;
    gap: 16px;
    align-items: stretch;
  }

  .document-actions {
    justify-content: center;
  }
}
</style>
