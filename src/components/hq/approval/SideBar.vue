<template>
  <div class="sidebar">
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

    <div class="register-button-container">
      <button @click="handleRegisterApproval" class="register-button">
        Đăng ký phê duyệt
      </button>
    </div>

    <!-- Tab Headers -->
    <div class="tab-headers">
      <div class="tab-container">
        <button
          @click="
            changeTab('Đệ trình');
            selectMenu('Đệ trình');
          "
          :class="['tab-button', { active: activeTab === 'Đệ trình' }]"
        >
          <span>Đệ trình</span>
        </button>
        <button
          @click="
            changeTab('Tiếp nhận');
            selectMenu('Tiếp nhận');
          "
          :class="['tab-button', { active: activeTab === 'Tiếp nhận' }]"
        >
          <span>Tiếp nhận</span>
        </button>
      </div>
    </div>

    <!-- Tab Content -->
    <div class="tab-content">
      <!-- Đệ trình Tab -->
      <div v-if="activeTab === 'Đệ trình'" class="tab-panel">
        <div
          class="menu-item"
          :class="{ active: computedActiveItem === 'Lưu tạm' }"
          @click="selectMenu('Lưu tạm')"
        >
          <div class="menu-content">
            <span class="menu-title">Lưu tạm</span>
          </div>
          <span class="count-badge">{{ props.counts['Lưu tạm'] }}</span>
        </div>
        <div
          class="menu-item"
          :class="{ active: computedActiveItem === 'Đang phê duyệt' }"
          @click="selectMenu('Đang phê duyệt')"
        >
          <div class="menu-content">
            <span class="menu-title">Đang phê duyệt</span>
          </div>
          <span class="count-badge">{{ props.counts['Đang phê duyệt'] }}</span>
        </div>
        <div
          class="menu-item"
          :class="{ active: computedActiveItem === 'Phê duyệt hoàn tất' }"
          @click="selectMenu('Phê duyệt hoàn tất')"
        >
          <div class="menu-content">
            <span class="menu-title">Phê duyệt hoàn tất</span>
          </div>
          <span class="count-badge">{{ props.counts['Phê duyệt hoàn tất'] }}</span>
        </div>
        <div
          class="menu-item"
          :class="{ active: computedActiveItem === 'Phê duyệt bị từ chối' }"
          @click="selectMenu('Phê duyệt bị từ chối')"
        >
          <div class="menu-content">
            <span class="menu-title">Phê duyệt bị từ chối</span>
          </div>
          <span class="count-badge">{{ props.counts['Phê duyệt bị từ chối'] }}</span>
        </div>
      </div>

      <!-- Tiếp nhận Tab -->
      <div v-if="activeTab === 'Tiếp nhận'" class="tab-panel">
        <!-- Tài liệu phê duyệt -->
        <div class="accordion-section">
          <div
            class="accordion-header"
            :class="{ active: computedActiveItem === 'Toàn bộ phê duyệt' }"
            @click="handleApprovalDocsClick"
          >
            <div class="accordion-title">
              <span>Tài liệu phê duyệt</span>
            </div>
            <div class="accordion-controls">
              <span class="count-badge">{{
                props.counts['Chờ phê duyệt'] +
                props.counts['Dự kiến phê duyệt'] +
                props.counts['Phê duyệt của tôi'] +
                props.counts['Phê duyệt của tôi (bị từ chối)']
              }}</span>
            </div>
          </div>
          <div
            v-if="openAccordions.includes('approval-docs')"
            class="accordion-content"
          >
            <div
              class="menu-item"
              :class="{ active: computedActiveItem === 'Chờ phê duyệt' }"
              @click="selectMenu('Chờ phê duyệt')"
            >
              <div class="menu-content">
                <span class="menu-title">Chờ phê duyệt</span>
              </div>
              <span class="count-badge">{{ props.counts['Chờ phê duyệt'] }}</span>
            </div>
            <div
              class="menu-item"
              :class="{ active: computedActiveItem === 'Dự kiến phê duyệt' }"
              @click="selectMenu('Dự kiến phê duyệt')"
            >
              <div class="menu-content">
                <span class="menu-title">Dự kiến phê duyệt</span>
              </div>
              <span class="count-badge">{{ props.counts['Dự kiến phê duyệt'] }}</span>
            </div>
            <div
              class="menu-item"
              :class="{ active: computedActiveItem === 'Phê duyệt của tôi' }"
              @click="selectMenu('Phê duyệt của tôi')"
            >
              <div class="menu-content">
                <span class="menu-title">Phê duyệt của tôi</span>
              </div>
              <span class="count-badge">{{ props.counts['Phê duyệt của tôi'] }}</span>
            </div>
            <div
              class="menu-item"
              :class="{ active: computedActiveItem === 'Phê duyệt của tôi (bị từ chối)' }"
              @click="selectMenu('Phê duyệt của tôi (bị từ chối)')"
            >
              <div class="menu-content">
                <span class="menu-title">Phê duyệt của tôi (bị từ chối)</span>
              </div>
              <span class="count-badge">{{ props.counts['Phê duyệt của tôi (bị từ chối)'] }}</span>
            </div>
          </div>
        </div>

        <!-- Tài liệu hợp tác -->
        <div class="accordion-section">
          <div
            class="accordion-header"
            :class="{ active: computedActiveItem === 'Toàn bộ hợp tác' }"
            @click="handleCollaborationDocsClick"
          >
            <div class="accordion-title">
              <span>Tài liệu hợp tác</span>
            </div>
            <div class="accordion-controls">
              <span class="count-badge">{{
                props.counts['Chờ hợp tác'] +
                props.counts['Dự kiến hợp tác'] +
                props.counts['Hợp tác của tôi'] +
                props.counts['Hợp tác của tôi (bị từ chối)']
              }}</span>
            </div>
          </div>
          <div
            v-if="openAccordions.includes('collaboration-docs')"
            class="accordion-content"
          >
            <div
              class="menu-item"
              :class="{ active: computedActiveItem === 'Chờ hợp tác' }"
              @click="selectMenu('Chờ hợp tác')"
            >
              <div class="menu-content">
                <span class="menu-title">Chờ hợp tác</span>
              </div>
              <span class="count-badge">{{ props.counts['Chờ hợp tác'] }}</span>
            </div>
            <div
              class="menu-item"
              :class="{ active: computedActiveItem === 'Dự kiến hợp tác' }"
              @click="selectMenu('Dự kiến hợp tác')"
            >
              <div class="menu-content">
                <span class="menu-title">Dự kiến hợp tác</span>
              </div>
              <span class="count-badge">{{ props.counts['Dự kiến hợp tác'] }}</span>
            </div>
            <div
              class="menu-item"
              :class="{ active: computedActiveItem === 'Hợp tác của tôi' }"
              @click="selectMenu('Hợp tác của tôi')"
            >
              <div class="menu-content">
                <span class="menu-title">Hợp tác của tôi</span>
              </div>
              <span class="count-badge">{{ props.counts['Hợp tác của tôi'] }}</span>
            </div>
            <div
              class="menu-item"
              :class="{ active: computedActiveItem === 'Hợp tác của tôi (bị từ chối)' }"
              @click="selectMenu('Hợp tác của tôi (bị từ chối)')"
            >
              <div class="menu-content">
                <span class="menu-title">Hợp tác của tôi (bị từ chối)</span>
              </div>
              <span class="count-badge">{{ props.counts['Hợp tác của tôi (bị từ chối)'] }}</span>
            </div>
          </div>
        </div>

        <!-- Tài liệu tham khảo -->
        <div class="accordion-section">
          <div
            class="accordion-header"
            :class="{ active: computedActiveItem === 'Tài liệu tham khảo' }"
            @click="selectMenu('Tài liệu tham khảo')"
          >
            <div class="accordion-title">
              <span>Tài liệu tham khảo</span>
            </div>
            <div class="accordion-controls">
              <span class="count-badge">{{ props.counts['Tài liệu tham khảo'] }}</span>
            </div>
          </div>
        </div>

        <!-- Tài liệu tiếp nhận -->
        <div class="accordion-section">
          <div
            class="accordion-header"
            :class="{ active: computedActiveItem === 'Tài liệu tiếp nhận' }"
            @click="selectMenu('Tài liệu tiếp nhận')"
          >
            <div class="accordion-title">
              <span>Tài liệu tiếp nhận</span>
            </div>
            <div class="accordion-controls">
              <span class="count-badge">{{ props.counts['Tài liệu tiếp nhận'] }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";

const emit = defineEmits(["select-menu", "tab-change", "register-approval"]);
const counts = ref({
  Toàn_bộ: 0,
  "Lưu tạm": 0,
  "Đang phê duyệt": 0,
  "Phê duyệt hoàn tất": 0,
  "Phê duyệt bị từ chối": 0,
});

const activeTab = ref("Đệ trình");
const activeItem = ref(""); // Phục hồi

const openAccordions = ref(["approval-docs", "collaboration-docs"]);

// Thay đổi tab
const changeTab = (tabValue) => {
  activeTab.value = tabValue;
  if (tabValue === "Đệ trình") {
    activeItem.value = "Đệ trình";
    emit("select-menu", "Đệ trình-Toàn bộ");
  } else if (tabValue === "Tiếp nhận") {
    activeItem.value = "Tiếp nhận";
    emit("select-menu", "Tiếp nhận-Toàn bộ");
  }
  emit("tab-change", tabValue);
};

// Chọn menu
const selectMenu = (menu) => {
  if (menu === "Đệ trình") {
    activeItem.value = "Đệ trình";
    emit("select-menu", "Đệ trình-Toàn bộ");
  } else if (menu === "Tiếp nhận") {
    activeItem.value = "Tiếp nhận";
    emit("select-menu", "Tiếp nhận-Toàn bộ");
  } else {
    activeItem.value = menu;
    emit("select-menu", menu);
  }
};

const props = defineProps({
  activeTab: [String, Number], // Nhận
  activeMenu: String, // Menu hiện tại được chọn
  counts: Object,
});

// Đồng bộ hóa activeItem với props.activeMenu
const computedActiveItem = computed(() => {
  // Ưu tiên sử dụng props.activeMenu, nếu không có thì dùng activeItem cục bộ
  return props.activeMenu || activeItem.value;
});

// Phương thức
const toggleAccordion = (accordionId) => {
  if (openAccordions.value.includes(accordionId)) {
    openAccordions.value = openAccordions.value.filter(
      (id) => id !== accordionId
    );
  } else {
    openAccordions.value.push(accordionId);
  }
};

const setActiveItem = (item) => {
  activeItem.value = item;
};

const handleRegisterApproval = () => {
  emit("register-approval");
};

const handleApprovalDocsClick = () => {
  // Khi nhấp vào tiêu đề tài liệu phê duyệt, chọn "Toàn bộ phê duyệt"
  selectMenu("Toàn bộ phê duyệt");
  // Chuyển đổi accordion
  toggleAccordion("approval-docs");
};

const handleCollaborationDocsClick = () => {
  // Khi nhấp vào tiêu đề tài liệu hợp tác, chọn "Toàn bộ hợp tác"
  selectMenu("Toàn bộ hợp tác");
  // Chuyển đổi accordion
  toggleAccordion("collaboration-docs");
};
</script>

<style scoped>
/* Container sidebar chính */
.sidebar {
  width: 230px; /* Thêm chiều rộng tối thiểu */
  flex-shrink: 0; /* Không bị co lại */
  background: #ffffff;
  border-right: 1px solid #e9ecef;
  display: flex;
  flex-direction: column;
  height: 100%; /* Cố định chiều cao toàn màn hình */
  overflow-x: hidden; /* Ngăn cuộn ngang */
  position: relative; /* Ngăn chồng lấn */
  z-index: 2;
}

/* Header */
.sidebar-header {
  padding: 20px 20px 0 20px;
  /* border-bottom: 1px solid #e9ecef; */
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

/* Tab header */
.tab-headers {
  border-bottom: 1px solid #e9ecef;
  background-color: white;
}

.tab-container {
  display: flex;
  width: 100%;
  background-color: white;
}

.tab-button {
  flex: 1;
  padding: 12px 16px;
  border: none;
  border-bottom: 2px solid transparent;
  background: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: #6c757d;
  transition: all 0.15s ease;
}

.tab-button:hover {
  color: #495057;
}

.tab-button.active {
  color: #007bff;
  border-bottom-color: #007bff;
}

.tab-icon {
  width: 16px;
  height: 16px;
}

/* Nội dung tab */
.tab-content {
  flex: 1;
  overflow-y: auto;
  background-color: white;
}

.tab-panel {
  padding: 8px;
}

/* Khu vực menu */
.menu-section {
  padding: 0 8px 8px 8px;
}

/* Item menu */
.menu-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px;
  margin-bottom: 4px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.15s ease;
  color: #495057;
}

.menu-item:hover {
  background: #e9ecef;
  color: #212529;
}

.menu-item.active {
  background: #e3f2fd;
  color: #1976d2;
  font-weight: 500;
}

.menu-item.nested {
  margin-left: 16px;
  padding: 6px 12px;
}

.menu-content {
  display: flex;
  align-items: center;
  gap: 8px;
}

.menu-title {
  font-size: 14px;
}

.menu-icon {
  width: 16px;
  height: 16px;
}

.menu-icon.urgent {
  color: #dc3545;
}

.menu-icon.scheduled {
  color: #fd7e14;
}

.menu-icon.collaboration {
  color: #007bff;
}

.menu-icon.collaboration-scheduled {
  color: #6f42c1;
}

.menu-icon.approved {
  color: #28a745;
}

.menu-icon.rejected {
  color: #dc3545;
}

/* Accordion */
.accordion-section {
  margin-bottom: 4px;
}

.accordion-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px;
  cursor: pointer;
  transition: background-color 0.15s ease;
}

.accordion-header:hover {
  background: #e9ecef;
}

.accordion-header.active {
  background: #e3f2fd;
  color: #1976d2;
  font-weight: 500;
}

.accordion-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
}

.accordion-icon {
  width: 16px;
  height: 16px;
}

.accordion-controls {
  display: flex;
  align-items: center;
  gap: 8px;
}

.accordion-content {
  padding: 4px 8px 8px 8px;
}

/* Badge đếm */
.count-badge {
  background: #e9ecef;
  color: #495057;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
  min-width: 20px;
  text-align: center;
}

/* Footer */
.sidebar-footer {
  padding: 8px;
  border-top: 1px solid #e9ecef;
}

.user-profile {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px;
  border-radius: 6px;
  cursor: pointer;
  transition: background-color 0.15s ease;
}

.user-profile:hover {
  background: #e9ecef;
}

.user-avatar {
  width: 32px;
  height: 32px;
  background: #e3f2fd;
  color: #1976d2;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 500;
}

.user-info {
  display: flex;
  flex-direction: column;
  flex: 1;
}

.user-name {
  font-weight: 600;
  font-size: 14px;
  color: #212529;
}

.user-role {
  font-size: 12px;
  color: #6c757d;
}

.register-button-container {
  padding: 12px 16px;
  border-bottom: 1px solid #e9ecef;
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
</style>
