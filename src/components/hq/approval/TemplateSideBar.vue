<template>
  <div class="template-sidebar">
    <!-- Header -->
    <div class="sidebar-header">
      <div class="header-item">
        <img
          src="@/assets/approval.png"
          alt="Quản lý phê duyệt"
          class="sidebar__icon"
        />Quản lý phê duyệt
      </div>
    </div>
    <!-- Nút đăng ký mẫu -->
    <div class="register-button-container">
      <button @click="openRegisterModal" class="register-button">
        Đăng ký mẫu
      </button>
    </div>

    <!-- Ô tìm kiếm -->
    <div class="search-container">
      <input
        v-model="searchQuery"
        type="text"
        placeholder="Tìm kiếm mẫu"
        class="search-input"
      />
      <span class="search-icon">🔍</span>
    </div>

    <!-- Trạng thái loading/lỗi/rỗng, giữ nguyên code cũ -->
    <div v-if="loading" class="loading-container">
      <div class="loading-spinner"></div>
      <p>Đang tải mẫu...</p>
    </div>
    <div v-if="error" class="error-container">
      <p class="error-message">{{ error }}</p>
      <button @click="fetchTemplates" class="retry-button">Thử lại</button>
    </div>
    <div
      v-if="!loading && !error && templates.length === 0"
      class="empty-container"
      style="background-color: white"
    >
      <svg
        class="empty-icon"
        width="48"
        height="48"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1"
      >
        <path
          d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"
        ></path>
        <polyline points="14,2 14,8 20,8"></polyline>
      </svg>
      <p>Không có mẫu nào được đăng ký.</p>
    </div>
    <!-- Danh sách mẫu -->
    <div
      class="template-list"
      v-if="!loading && !error && templates.length > 0"
    >
      <div
        v-for="(template, index) in filteredTemplates"
        :key="template?.id || `template-${index}`"
        :class="[
          'template-card',
          { selected: selectedTemplateId === template.id },
          { draggable: isReorderMode && selectedTemplateId === template.id },
          { disabled: isReorderMode && selectedTemplateId !== template.id },
          { 'drag-over': dragOverIndex === index },
        ]"
        :draggable="isReorderMode && selectedTemplateId === template.id"
        @click="handleTemplateClick(template)"
        @dragstart="handleDragStart(index, $event)"
        @dragend="handleDragEnd"
        @dragover="handleDragOver(index, $event)"
        @dragleave="handleDragLeave"
        @drop="handleDrop(index, $event)"
      >
        <div class="template-card-header">
          <img src="@/assets/approval-template.png" class="template-icon" />
          <div class="template-card-info">
            <div class="template-name">{{ template.name }}</div>
          </div>
        </div>
        <div class="template-description">{{ template.description }}</div>
        <!-- Khi ở chế độ thay đổi thứ tự, hiển thị overlay cho mẫu không được chọn -->
        <div
          v-if="isReorderMode && selectedTemplateId !== template.id"
          class="disabled-overlay"
        >
          <span class="disabled-text">Chỉ có thể di chuyển mẫu đã chọn</span>
        </div>
      </div>
    </div>
    <TemplateRegisterModal
      v-if="showRegisterModal"
      @close="closeRegisterModal"
      @success="handleRegisterSuccess"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from "vue";
import api from "@/lib/api";
import TemplateRegisterModal from "./TemplateRegisterModal.vue";

// Nhận mẫu được chọn từ bên ngoài qua props
const props = defineProps({
  selectedTemplate: Object,
  isReorderMode: {
    type: Boolean,
    default: false,
  },
});

// Dữ liệu phản ứng
const templates = ref([]);
const originalTemplates = ref([]); // Lưu thứ tự gốc
const selectedTemplateId = ref(null);
const searchQuery = ref("");
const loading = ref(false);
const error = ref("");
const showRegisterModal = ref(false);

// Liên quan đến kéo thả
const draggedIndex = ref(null);
const dragOverIndex = ref(null);

// Định nghĩa sự kiện
const emit = defineEmits(["select-template", "reorder-change"]);

// Khi mẫu được chọn từ bên ngoài thay đổi, cập nhật trạng thái bên trong
watch(
  () => props.selectedTemplate,
  (newTemplate) => {
    if (newTemplate?.id) {
      selectedTemplateId.value = newTemplate.id;
    }
  },
  { immediate: true }
);

// Theo dõi chế độ thay đổi thứ tự
watch(
  () => props.isReorderMode,
  (newMode) => {
    if (newMode) {
      // Khi bắt đầu chế độ thay đổi thứ tự, lưu thứ tự gốc
      originalTemplates.value = [...templates.value];
    }
  }
);

// Thuộc tính tính toán - lọc tìm kiếm
const filteredTemplates = computed(() => {
  if (!searchQuery.value.trim()) {
    return templates.value;
  }

  const query = searchQuery.value.toLowerCase().trim();
  return templates.value.filter(
    (template) =>
      template.name.toLowerCase().includes(query) ||
      template.description?.toLowerCase().includes(query)
  );
});

// Lấy danh sách mẫu
const fetchTemplates = async () => {
  loading.value = true;
  error.value = "";

  try {
    const { data } = await api.get("/api/hq/approvals/templates");
    templates.value = data;
    originalTemplates.value = [...data]; // Lưu cả bản gốc

    // Nếu chưa chọn mẫu nào thì mặc định chọn mẫu đầu tiên
    if (data.length > 0 && !selectedTemplateId.value) {
      selectTemplate(data[0]);
    } else if (selectedTemplateId.value) {
      // Nếu đã chọn mẫu thì chọn lại mẫu đó
      const selectedTemplate = data.find(
        (t) => t.id === selectedTemplateId.value
      );
      if (selectedTemplate) {
        emit("select-template", selectedTemplate);
      } else if (data.length > 0) {
        // Nếu mẫu đã chọn không còn trong danh sách thì chọn mẫu đầu tiên
        selectTemplate(data[0]);
      }
    }
  } catch (err) {
    console.error("Lỗi tải danh sách mẫu:", err);
    error.value = "Không thể tải danh sách mẫu.";
  } finally {
    loading.value = false;
  }
};

// Chọn mẫu
const selectTemplate = (template) => {
  selectedTemplateId.value = template.id;
  emit("select-template", template);
};

// Xử lý click vào mẫu
const handleTemplateClick = (template) => {
  // Chỉ cho phép chọn mẫu khi không ở chế độ thay đổi thứ tự
  if (!props.isReorderMode) {
    selectTemplate(template);
  }
};

// Xử lý kéo thả
const handleDragStart = (index, event) => {
  if (!props.isReorderMode) return;

  const template = filteredTemplates.value[index];
  // Chỉ cho phép kéo mẫu đã chọn
  if (selectedTemplateId.value !== template.id) {
    event.preventDefault();
    return;
  }

  draggedIndex.value = index;
  event.dataTransfer.effectAllowed = "move";
  event.dataTransfer.setData("text/html", event.target);
};

const handleDragEnd = () => {
  draggedIndex.value = null;
  dragOverIndex.value = null;
};

const handleDragOver = (index, event) => {
  if (!props.isReorderMode) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = "move";
  dragOverIndex.value = index;
};

const handleDragLeave = () => {
  dragOverIndex.value = null;
};

const handleDrop = (dropIndex, event) => {
  if (!props.isReorderMode) return;
  event.preventDefault();

  if (draggedIndex.value === null || draggedIndex.value === dropIndex) {
    dragOverIndex.value = null;
    return;
  }

  // Thay đổi thứ tự chỉ ở local (không gọi API)
  const newTemplates = [...templates.value];
  const draggedItem = newTemplates[draggedIndex.value];

  // Xóa mẫu được kéo khỏi mảng
  newTemplates.splice(draggedIndex.value, 1);

  // Chèn vào vị trí mới
  newTemplates.splice(dropIndex, 0, draggedItem);

  // Cập nhật trạng thái local
  templates.value = newTemplates;

  console.log(
    `Mẫu ${draggedItem.name} đã được di chuyển từ vị trí ${
      draggedIndex.value + 1
    } đến vị trí ${dropIndex + 1} (chỉ local)`
  );

  // Thông báo cho component cha về thay đổi thứ tự
  emit("reorder-change", {
    templateId: draggedItem.id,
    oldIndex: draggedIndex.value,
    newIndex: dropIndex,
    newOrder: newTemplates,
  });

  draggedIndex.value = null;
  dragOverIndex.value = null;
};

// Hủy thay đổi thứ tự (khôi phục về bản gốc)
const cancelReorder = () => {
  templates.value = [...originalTemplates.value];
  console.log("Đã hủy thay đổi thứ tự");
};

// Sau khi hoàn tất thay đổi thứ tự, lấy dữ liệu mới nhất từ server
const completeReorder = async () => {
  await fetchTemplates();
  console.log("Làm mới danh sách sau khi hoàn tất thay đổi thứ tự");
};

// Khi component mount, tải dữ liệu
onMounted(() => {
  fetchTemplates();
});

// Hàm liên quan đến modal
const openRegisterModal = () => {
  showRegisterModal.value = true;
};

const closeRegisterModal = () => {
  showRegisterModal.value = false;
};

const handleRegisterSuccess = () => {
  closeRegisterModal();
  fetchTemplates(); // Làm mới danh sách mẫu
};

// Lộ hàm để khi đổi tab có thể reload lại danh sách mẫu
defineExpose({
  refreshTemplates: fetchTemplates,
  cancelReorder,
  completeReorder,
});
</script>

<style scoped>
.sidebar-header {
  padding: 20px 20px 0 20px;
  background: white;
}
.header-item {
  font-weight: 500;
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
}
.sidebar__icon {
  width: 15px;
  height: 15px;
}

.template-sidebar {
  width: 230px;
  height: 100%;
  background: #f8f9fa;
  border-right: 1px solid #e9ecef;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.register-button-container {
  padding: 12px 16px;
  background: white;
}
.register-button {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 8px 12px;
  background: #4066fa;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s ease;
}
.register-button:hover {
  background: #2746b6;
}

/* 검색창 스타일 OrderSideBar와 유사하게 */
.search-container {
  position: relative;
  padding: 16px;
  border-bottom: 1px solid #e9ecef;
  background: white;
}
.search-input {
  width: 100%;
  padding: 6px 25px 5px 10px;
  border: 1px solid #dee2e6;
  border-radius: 6px;
  font-size: 12px;
  box-sizing: border-box;
}
.search-icon {
  position: absolute;
  right: 26px;
  top: 50%;
  transform: translateY(-50%);
  color: #6c757d;
}

.template-list {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  background-color: white;
}

.template-card {
  background: white;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  padding: 16px;
  cursor: pointer;
  transition: all 0.2s;
  position: relative;
  display: flex;
  flex-direction: column;
}
.template-card-header {
  display: flex;
  align-items: center;
  gap: 12px;
}
.template-icon {
  width: 23px;
  height: 22px;
}
.template-card-info {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 2px;
}
.template-name {
  font-size: 13px;
  font-weight: 600;
  color: #212529;
  margin-bottom: 2px;
}
.template-description {
  font-size: 12px;
  color: #6c757d;
  margin: 10px;
}
.template-card.selected {
  border-color: #667eea;
  background: #f8f9ff;
}
.template-card.draggable {
  cursor: move;
}
.template-card.disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
.template-card.drag-over {
  border-color: #667eea;
  background: #e8f0fe;
  transform: scale(1.02);
}
.disabled-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  z-index: 10;
}
.disabled-text {
  font-size: 12px;
  color: #6c757d;
  font-weight: 500;
  text-align: center;
  padding: 8px;
}

.loading-container,
.error-container,
.empty-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  padding: 80px 20px 40px 20px;
  text-align: center;
  color: #6c757d;
  background-color: white;
  min-height: 180px;
}

.loading-spinner {
  width: 32px;
  height: 32px;
  border: 3px solid #f3f3f3;
  border-top: 3px solid #667eea;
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

.error-message {
  margin: 0 0 16px 0;
  color: #dc3545;
}

.retry-button {
  background: #667eea;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  transition: background 0.2s ease;
}

.retry-button:hover {
  background: #5a67d8;
}

.empty-icon {
  color: #adb5bd;
  margin-bottom: 16px;
}

/* 스크롤바 스타일링 */
.template-list::-webkit-scrollbar {
  width: 6px;
}

.template-list::-webkit-scrollbar-track {
  background: transparent;
}

.template-list::-webkit-scrollbar-thumb {
  background: #dee2e6;
  border-radius: 3px;
}

.template-list::-webkit-scrollbar-thumb:hover {
  background: #adb5bd;
}
</style>