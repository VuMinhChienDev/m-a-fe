<template>
  <div class="info-form">
    <!-- Hiển thị ApprovalList khi ở menu liên quan đến nộp đơn -->
    <ApprovalList
      v-if="shouldShowApprovalList"
      :approvalList="approvalList"
      :activeTab="activeTab"
      @tab-change="handleTabChange"
      @select-menu="handleSelectMenu"
      @document-view="handleDocumentView"
      @edit-document="handleEditDocument"
      @refresh-list="handleRefreshList"
    />

    <!-- Hiển thị ReceptionList khi ở menu liên quan đến nhận đơn -->
    <ReceptionList
      v-if="shouldShowReceptionList"
      :approvalList="approvalList"
      :activeTab="activeTab"
      @tab-change="handleTabChange"
    />

    <!-- Hiển thị ReceptionApproverList khi ở menu liên quan đến tài liệu phê duyệt -->
    <ReceptionApproverList
      v-if="shouldShowReceptionApproverList"
      :approvalList="approvalList"
      :activeTab="activeTab"
      @tab-change="handleTabChange"
      @select-menu="handleSelectMenu"
      @document-view="handleDocumentView"
    />

    <!-- Hiển thị ReceptionCooperatorList khi ở menu liên quan đến tài liệu hỗ trợ -->
    <ReceptionCooperatorList
      v-if="shouldShowReceptionCooperatorList"
      :approvalList="approvalList"
      :activeTab="activeTab"
      @tab-change="handleTabChange"
      @select-menu="handleSelectMenu"
      @document-view="handleDocumentView"
    />

    <!-- Hiển thị ReferenceList khi ở menu liên quan đến tài liệu tham chiếu -->
    <ReferenceList
      v-if="shouldShowReferenceList"
      :approvalList="approvalList"
    />

    <!-- Hiển thị NotificationList khi ở menu liên quan đến tài liệu nhận -->
    <NotificationList
      v-if="shouldShowNotificationList"
      :approvalList="approvalList"
    />
  </div>
</template>

<script setup>
import { defineProps, computed } from "vue";
import { useRouter } from "vue-router";
import ApprovalList from "@/components/hq/approval/ApprovalList.vue";
import ReceptionList from "@/components/hq/approval/sidebarReception/ReceptionList.vue";
import ReceptionApproverList from "@/components/hq/approval/sidebarReception/ReceptionApproverList.vue";
import ReceptionCooperatorList from "@/components/hq/approval/sidebarReception/ReceptionCooperatorList.vue";
import ReferenceList from "@/components/hq/approval/sidebarReception/ReferenceList.vue";
import NotificationList from "@/components/hq/approval/sidebarReception/NotificationList.vue";

const router = useRouter();

// Cả hai đều cần để menu và tab hoạt động
const handleTabChange = (tabValue) => {
  emit("tab-change", tabValue); // Truyền đến Info.vue
};
const handleSelectMenu = (menuValue) => {
  emit("select-menu", menuValue); // Truyền đến Info.vue
};
const handleEditDocument = (document) => {
  emit("edit-document", document);
};
const handleRefreshList = () => {
  emit("refresh-list");
};
const emit = defineEmits([
  "tab-change",
  "select-menu",
  "edit-document",
  "refresh-list",
]);

const props = defineProps({
  approvalList: {
    type: Array,
    required: true,
  },
  activeTab: { type: String, required: true },
  activeMenu: { type: String, required: true },
});

// Kiểm tra xem có phải menu liên quan đến nộp đơn không
const isSentMenu = computed(() => {
  const sentMenus = ["Nộp", "Lưu tạm", "Đang phê duyệt", "Phê duyệt hoàn tất", "Bị từ chối"];
  return sentMenus.includes(props.activeMenu);
});

// Kiểm tra xem có phải menu liên quan đến nhận đơn không (trừ tài liệu hỗ trợ)
const isReceivedMenu = computed(() => {
  const receivedMenus = [
    "Nhận",
    "Yêu cầu phê duyệt",
    "Chờ phê duyệt",
    "Phê duyệt của tôi",
    "Từ chối của tôi",
  ];
  return receivedMenus.includes(props.activeMenu);
});

// Kiểm tra xem có phải menu liên quan đến tài liệu phê duyệt không
const isApproverMenu = computed(() => {
  const approverMenus = [
    "Phê duyệt-Tất cả",
    "Chờ phê duyệt",
    "Dự kiến phê duyệt",
    "Phê duyệt của tôi",
    "Từ chối của tôi",
  ];
  return approverMenus.includes(props.activeMenu);
});

// Kiểm tra xem có phải menu liên quan đến tài liệu hỗ trợ không
const isCooperatorMenu = computed(() => {
  const cooperatorMenus = [
    "Hỗ trợ-Tất cả",
    "Chờ hỗ trợ",
    "Dự kiến hỗ trợ",
    "Hỗ trợ của tôi",
    "Từ chối hỗ trợ của tôi",
  ];
  return (
    cooperatorMenus.includes(props.activeMenu) ||
    cooperatorMenus.includes(props.activeTab)
  );
});

// Kiểm tra tab liên quan đến nộp đơn
const isSentTab = computed(() => {
  // activeTab hoặc activeMenu thuộc các tab/menu liên quan đến nộp đơn
  const sentTabs = ["Tất cả", "Lưu tạm", "Đang phê duyệt", "Phê duyệt hoàn tất", "Bị từ chối"];
  return (
    sentTabs.includes(props.activeTab) || sentTabs.includes(props.activeMenu)
  );
});

// Điều kiện hiển thị cuối cùng - quyết định dựa trên activeMenu
const shouldShowApprovalList = computed(() => {
  // Hiển thị khi ở menu liên quan đến nộp đơn hoặc menu "Nộp-Tất cả"
  return isSentMenu.value || props.activeMenu === "Nộp-Tất cả";
});

const shouldShowReceptionList = computed(() => {
  // Hiển thị khi ở menu liên quan đến nhận đơn hoặc "Nhận-Tất cả" (trừ menu tài liệu phê duyệt và hỗ trợ)
  return (
    (isReceivedMenu.value || props.activeMenu === "Nhận-Tất cả") &&
    !isApproverMenu.value &&
    !isCooperatorMenu.value
  );
});

const shouldShowReceptionApproverList = computed(() => {
  // Hiển thị khi ở menu liên quan đến tài liệu phê duyệt (trừ "Nhận-Tất cả")
  return isApproverMenu.value && props.activeMenu !== "Nhận-Tất cả";
});

const shouldShowReceptionCooperatorList = computed(() => {
  // Hiển thị khi ở menu liên quan đến tài liệu hỗ trợ
  return isCooperatorMenu.value;
});

const shouldShowReferenceList = computed(() => {
  // Hiển thị khi ở menu tài liệu tham chiếu
  return props.activeMenu === "Tài liệu tham chiếu";
});

const shouldShowNotificationList = computed(() => {
  // Hiển thị khi ở menu tài liệu nhận
  return props.activeMenu === "Tài liệu nhận";
});

const handleDocumentView = (document) => {
  if (document && document.approvalId) {
    router.push(`/approval/${document.approvalId}`);
  }
};
</script>

<style scoped>
.info-form {
  background: #fff;
  border-radius: 0 0 12px 12px;
  box-shadow: 0 2px 8px 0 rgba(64, 102, 250, 0.03);
  padding: 12px 10px;
  width: 100%;
  box-sizing: border-box;
}

.approval-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.empty-state {
  text-align: center;
  padding: 48px;
  color: #6c757d;
  font-size: 1.1rem;
  width: 100%;
  box-sizing: border-box;
}

.approval-items {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.approval-item {
  background: #fff;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  padding: 16px;
  transition: all 0.2s ease;
}

.approval-item:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transform: translateY(-1px);
}

.approval-item__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.approval-item__title {
  font-size: 1.1rem;
  font-weight: 600;
  color: #212529;
}

.approval-item__status {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 0.9rem;
  font-weight: 500;
}

.status-draft {
  background: #e9ecef;
  color: #495057;
}

.status-progress {
  background: #e3f2fd;
  color: #1976d2;
}

.status-approved {
  background: #e8f5e9;
  color: #2e7d32;
}

.status-rejected {
  background: #ffebee;
  color: #c62828;
}

.approval-item__content {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.approval-item__info {
  display: flex;
  gap: 16px;
  color: #6c757d;
  font-size: 0.9rem;
}

.approval-item__description {
  color: #495057;
  font-size: 0.95rem;
  line-height: 1.5;
}
</style>
