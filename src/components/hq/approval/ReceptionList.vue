
<template>
  <div class="info-form">
    <ApprovalDetail
      v-if="isDetailViewMode"
      :document="selectedDocument"
      @close-detail="
        () => {
          isDetailViewMode.value = false;
          selectedDocument.value = null;
        }
      "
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

          <!-- Danh sách thẻ tài liệu -->
          <div class="document-cards">
            <div
              v-for="document in group.documents"
              :key="document.approvalId"
              class="document-card"
              @click="openDocument(document)"
            >
              <!-- Bên trái: Biểu tượng và thông tin tài liệu -->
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

              <!-- Bên phải: Nút hành động -->
              <div class="document-actions">
                <button
                  v-if="canApprove(document)"
                  class="action-btn approve-btn"
                  @click.stop="approveDocument(document)"
                >
                  Phê duyệt
                </button>
                <button
                  v-else-if="canEdit(document)"
                  class="action-btn edit-btn"
                  @click.stop="editDocument(document)"
                >
                  Chỉnh sửa
                </button>
                <button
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
          <h3>Không có tài liệu nhận được</h3>
          <p>{{ getEmptyMessage() }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";
import ApprovalDetail from "@/components/hq/approval/Detail/ApprovalDetail.vue";
import { useRouter } from "vue-router";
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

const router = useRouter();

// Dữ liệu phản ứng
const activeTab = computed(() => props.activeTab);
const searchQuery = ref("");

// Quản lý trạng thái chế độ xem chi tiết
const isDetailViewMode = ref(false);
const selectedDocument = ref(null);

// Cài đặt tab (cho tài liệu nhận được)
const tabs = [
  { label: "Tất cả", value: "Tất cả" },
  { label: "Đang phê duyệt", value: "Đang phê duyệt" },
  { label: "Hoàn tất phê duyệt", value: "Hoàn tất phê duyệt" },
  { label: "Phê duyệt bị từ chối", value: "Phê duyệt bị từ chối" },
];

// Ánh xạ trạng thái
const statusMap = {
  DRAFT: "Lưu tạm",
  IN_PROGRESS: "Đang phê duyệt",
  APPROVED: "Hoàn tất phê duyệt",
  REJECTED: "Phê duyệt bị từ chối",
};

// Tài liệu được lọc
const filteredDocuments = computed(() => {
  let documents = props.approvalList || [];

  // Lọc theo tab
  if (activeTab.value !== "Tất cả") {
    const targetStatus = Object.keys(statusMap).find(
      (key) => statusMap[key] === activeTab.value
    );
    if (targetStatus) {
      documents = documents.filter((doc) => doc.status === targetStatus);
    }
  }

  // Lọc theo tìm kiếm
  if (searchQuery.value.trim()) {
    const query = searchQuery.value.toLowerCase();
    documents = documents.filter(
      (doc) =>
        doc.title.toLowerCase().includes(query) ||
        doc.drafterName.toLowerCase().includes(query)
    );
  }

  return documents;
});

// Nhóm theo ngày
const groupedDocuments = computed(() => {
  const groups = {};
  filteredDocuments.value.forEach((document) => {
    const date = formatDate(document.createdAt);
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(document);
  });

  return Object.keys(groups)
    .sort((a, b) => new Date(b) - new Date(a))
    .map((date) => ({
      date,
      documents: groups[date],
    }));
});

// Chọn tab
const selectTab = (tabValue) => {
  emit("tab-change", tabValue);
};

// Xử lý tìm kiếm
const handleSearch = () => {
  // Logic tìm kiếm được xử lý trong computed
};

// Mở tài liệu
const openDocument = (document) => {
  selectedDocument.value = document;
  isDetailViewMode.value = true;
  emit("document-click", document);
};

// Xem chi tiết tài liệu
const viewDocument = (document) => {
  emit("document-view", document);
};

// Phê duyệt tài liệu
const approveDocument = (document) => {
  emit("document-approve", document);
};

// Chỉnh sửa tài liệu
const editDocument = (document) => {
  const id = document.approvalId || document.id || document.documentId;
  if (!id) {
    toast.warning("Không có approvalId!");
    return;
  }
  router.push({
    name: "approval-edit",
    params: { id },
  });
};

// Kiểm tra khả năng phê duyệt
const canApprove = (document) => {
  return document.status === "IN_PROGRESS";
};

// Kiểm tra khả năng chỉnh sửa
const canEdit = (document) => {
  return document.status === "DRAFT";
};

// Lớp theo loại tài liệu
const getDocumentTypeClass = (code) => {
  const typeMap = {
    PURCHASE: "type-purchase",
    ORDER: "type-order",
    RETURN: "type-return",
  };
  return typeMap[code] || "type-default";
};

// Văn bản theo loại tài liệu
const getDocumentTypeText = (code) => {
  const typeMap = {
    PURCHASE: "Phê duyệt mua hàng",
    ORDER: "Phê duyệt đơn hàng",
    RETURN: "Phê duyệt trả hàng",
  };
  return typeMap[code] || "Phê duyệt khác";
};

// Định dạng ngày
const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString("vi-VN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

// Định dạng ngày giờ
const formatDateTime = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString("vi-VN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
};

// Định dạng số tiền
const formatAmount = (amount) => {
  return new Intl.NumberFormat("vi-VN").format(amount) + "đ";
};

// Thông báo trạng thái rỗng
const getEmptyMessage = () => {
  const messages = {
    "Tất cả": "Không có tài liệu phê duyệt nhận được.",
    "Đang phê duyệt": "Không có tài liệu đang phê duyệt nhận được.",
    "Hoàn tất phê duyệt": "Không có tài liệu hoàn tất phê duyệt nhận được.",
    "Phê duyệt bị từ chối": "Không có tài liệu phê duyệt bị từ chối nhận được.",
  };
  return messages[activeTab.value] || messages["Tất cả"];
};
</script>


<style scoped>
.info-form {
  background: #fff;
  border-radius: 0 0 12px 12px;
  box-shadow: 0 2px 8px 0 rgba(64, 102, 250, 0.03);
  padding: 24px 32px;
  width: 100%;
  box-sizing: border-box;
}

.tab-container {
  margin-bottom: 24px;
}

.tab-list {
  display: flex;
  gap: 8px;
  border-bottom: 1px solid #e9ecef;
}

.tab-button {
  padding: 12px 24px;
  border: none;
  background: none;
  color: #6c757d;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  border-bottom: 2px solid transparent;
  transition: all 0.2s ease;
}

.tab-button:hover {
  color: #495057;
}

.tab-button.active {
  color: #4066fa;
  border-bottom-color: #4066fa;
}

.search-section {
  margin-bottom: 24px;
}

.search-box {
  position: relative;
  max-width: 400px;
}

.search-icon {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  width: 20px;
  height: 20px;
  color: #6c757d;
}

.search-box input {
  width: 100%;
  padding: 12px 12px 12px 44px;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s ease;
}

.search-box input:focus {
  border-color: #4066fa;
}

.document-list {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.date-group {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.date-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 0;
}

.calendar-icon {
  width: 20px;
  height: 20px;
  color: #6c757d;
}

.date-text {
  font-size: 16px;
  font-weight: 600;
  color: #495057;
}

.document-cards {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.document-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border: 1px solid #e9ecef;
  border-radius: 12px;
  background: #fff;
  cursor: pointer;
  transition: all 0.2s ease;
}

.document-card:hover {
  border-color: #4066fa;
  box-shadow: 0 4px 12px rgba(64, 102, 250, 0.1);
}

.document-info {
  display: flex;
  align-items: center;
  gap: 16px;
  flex: 1;
}

.document-icon {
  width: 48px;
  height: 48px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.document-icon svg {
  width: 24px;
  height: 24px;
}

.type-purchase {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.type-order {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.type-return {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.type-default {
  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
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
  align-items: center;
  gap: 16px;
  font-size: 14px;
  color: #6c757d;
}

.document-type {
  background: #f8f9fa;
  padding: 4px 8px;
  border-radius: 4px;
  font-weight: 500;
}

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
  background: #3451d1;
}

.edit-btn {
  background: #28a745;
  color: white;
}

.edit-btn:hover {
  background: #218838;
}

.detail-btn {
  background: #6c757d;
  color: white;
}

.detail-btn:hover {
  background: #5a6268;
}

.empty-state {
  text-align: center;
  padding: 48px;
  color: #6c757d;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.empty-state h3 {
  font-size: 18px;
  font-weight: 600;
  margin: 0 0 8px 0;
  color: #495057;
}

.empty-state p {
  font-size: 14px;
  margin: 0;
}
</style>
