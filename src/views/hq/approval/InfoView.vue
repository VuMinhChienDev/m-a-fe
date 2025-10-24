<template>
  <div class="app">
    <NavBar />
    <div class="main-container">
      <!-- Thanh bên thông thường (Tab Bảng điều khiển, Phê duyệt điện tử) -->
      <SideBar
        v-if="currentTabIndex !== 2"
        :activeTab="activeTab.toString()"
        :activeMenu="activeMenu"
        :counts="approvalCounts"
        @select-menu="handleSelectMenu"
        @register-approval="handleRegisterApproval"
      />

      <!-- Thanh bên mẫu (Tab Mẫu phê duyệt) -->
      <TemplateSideBar
        v-if="currentTabIndex === 2"
        :selectedTemplate="selectedTemplate"
        :isReorderMode="isReorderMode"
        @select-template="handleTemplateSelect"
        @reorder-change="handleReorderChange"
        @reorder-cancel="handleReorderCancel"
        ref="templateSidebarRef"
      />

      <!-- Quản lý thông tin chi tiết và danh sách trong thành phần Info -->
      <Info
        :approvalList="approvalList"
        :activeTab="activeTab.toString()"
        :activeMenu="activeMenu"
        :isRegistrationMode="isRegistrationMode"
        :reorderChanges="reorderChanges"
        :selectedTemplate="selectedTemplate"
        :approvalId="approvalId"
        :approvalDetail="approvalDetail"
        :activeTabSwitch="
          currentTabIndex === 2
            ? 1
            : currentTabIndex === 1
            ? 0
            : currentTabIndex
        "
        @active-tab-change="handleActiveTabChange"
        @toggle-registration-mode="handleToggleRegistrationMode"
        @template-deleted="handleTemplateDeleted"
        @template-updated="handleTemplateUpdated"
        @reorder-mode-changed="handleReorderModeChanged"
        @reorder-complete="handleReorderComplete"
        @reorder-cancel="handleReorderCancel"
        @tab-change="handleTabChange"
        @select-menu="handleSelectMenu"
        @refresh-list="handleRefreshList"
        @approval-submitted="handleApprovalSubmitted"
        @close-detail="$router.push('/approval')"
        @counts-refresh="handleCountsRefresh"
        @document-type="handleDocumentType"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, watch, nextTick, onMounted, computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import NavBar from "@/components/hq/common/NavBar.vue";
import SideBar from "@/components/hq/approval/SideBar.vue";
import TemplateSideBar from "@/components/hq/approval/TemplateSideBar.vue";
import Info from "@/components/hq/approval/Info.vue";
import api from "@/lib/api";
import { useToast } from "@/composables/useToast";

const toast = useToast();

const approvalList = ref([]);
const mainTab = ref("Trình"); // 'Trình' hoặc 'Tiếp nhận'
const activeMenu = ref("Trình-Tất cả");
const activeTab = ref("Tất cả");
const currentTabIndex = ref(0); // Chỉ số tab hiện tại (0: Bảng điều khiển, 1: Phê duyệt điện tử, 2: Mẫu phê duyệt)
const isRegistrationMode = ref(false); // Trạng thái kích hoạt chế độ đăng ký

// Biến liên quan đến mẫu phê duyệt
const selectedTemplate = ref(null); // Thông tin mẫu được chọn
const isReorderMode = ref(false); // Trạng thái kích hoạt chế độ sắp xếp lại
const templateSidebarRef = ref(null); // Tham chiếu đến thanh bên mẫu phê duyệt
const reorderChanges = ref([]); // Lưu thông tin thay đổi thứ tự

const route = useRoute();
const router = useRouter();
const approvalId = ref(route.params.approvalId);
const approvalDetail = ref(null);

// Lưu loại tài liệu hiện tại
const currentDocumentType = ref("ORDER");

// Kích hoạt tab Đang phê duyệt/Đã phê duyệt tự động khi truy cập qua query string (tab)
if (route.query.tab === "Đang phê duyệt") {
  activeTab.value = "Đang phê duyệt";
  activeMenu.value = "Đang phê duyệt";
  currentTabIndex.value = 1;
}
if (route.query.tab === "Đã phê duyệt") {
  activeTab.value = "Đã phê duyệt";
  activeMenu.value = "Đã phê duyệt";
  currentTabIndex.value = 1;
}

// Phát hiện chế độ đăng ký/sửa đổi
const isRegisterMode = computed(() => {
  return (
    route.name === "approval-register" ||
    route.path.includes("/approval/register")
  );
});

// Tự động kích hoạt chế độ đăng ký khi ở chế độ đăng ký
watch(
  isRegisterMode,
  (newValue) => {
    if (newValue) {
      console.log("Phát hiện chế độ đăng ký:", route.path);
      isRegistrationMode.value = true;
      currentTabIndex.value = 1; // Tab Phê duyệt điện tử
      activeTab.value = "Phê duyệt điện tử";
    }
  },
  { immediate: true }
);

const handleSelectMenu = (menuValue) => {
  const sentMenus = ["Trình-Tất cả", "Lưu tạm", "Đang phê duyệt", "Đã phê duyệt", "Đã từ chối"];

  if (sentMenus.includes(menuValue)) {
    mainTab.value = "Trình";
  } else {
    mainTab.value = "Tiếp nhận";
  }

  activeMenu.value = menuValue;

  if (menuValue.endsWith("-Tất cả")) {
    activeTab.value = "Tất cả";
  } else {
    activeTab.value = menuValue;
  }

  currentTabIndex.value = 1;
  isRegistrationMode.value = false;

  // Thoát khỏi chế độ xem chi tiết khi nhấp vào thanh bên trong chế độ xem chi tiết
  if (approvalId.value) {
    approvalId.value = null;
    approvalDetail.value = null;
    router.push("/approval");
  }
};

const handleTabChange = (tab) => {
  activeTab.value = tab;
};

const handleActiveTabChange = (tabIndex) => {
  currentTabIndex.value = tabIndex;

  // Vô hiệu hóa chế độ đăng ký khi chuyển sang tab Mẫu phê duyệt
  if (tabIndex === 2) {
    isRegistrationMode.value = false;
  }
};

const handleTemplateSelect = (template) => {
  selectedTemplate.value = template;
};

const handleRegisterApproval = () => {
  // Chuyển đến tab Phê duyệt điện tử và kích hoạt chế độ đăng ký khi nhấn nút đăng ký phê duyệt từ bất kỳ tab nào
  currentTabIndex.value = 1; // Chọn tab Phê duyệt điện tử
  activeTab.value = "Phê duyệt điện tử"; // Thay đổi tab của Info thành Phê duyệt điện tử
  isRegistrationMode.value = true; // Kích hoạt chế độ đăng ký
};

const handleToggleRegistrationMode = (value) => {
  isRegistrationMode.value =
    value !== undefined ? value : !isRegistrationMode.value;
  if (value === false) {
    currentTabIndex.value = 1; // Chỉ số tab Phê duyệt điện tử
    activeTab.value = "Lưu tạm"; // Tên tab danh sách lưu tạm
  }
};

// Xử lý xóa mẫu
const handleTemplateDeleted = () => {
  selectedTemplate.value = null;
  // Làm mới thanh bên
  if (templateSidebarRef.value) {
    templateSidebarRef.value.refreshTemplates();
  }
};

// Xử lý cập nhật mẫu
const handleTemplateUpdated = () => {
  // Làm mới thanh bên
  if (templateSidebarRef.value) {
    templateSidebarRef.value.refreshTemplates();
  }
};

// Xử lý chế độ sắp xếp lại
const handleReorderModeChanged = (mode) => {
  isReorderMode.value = mode;
  if (!mode) {
    // Khởi tạo lại thông tin thay đổi khi thoát chế độ sắp xếp
    reorderChanges.value = [];
  }
};

// Lưu thông tin thay đổi thứ tự
const handleReorderChange = (changeInfo) => {
  reorderChanges.value.push(changeInfo);
  console.log("Lưu thông tin thay đổi thứ tự:", changeInfo);
};

// Xử lý hoàn tất sắp xếp lại
const handleReorderComplete = async () => {
  if (reorderChanges.value.length === 0) {
    console.log("Không có thay đổi thứ tự.");
    return;
  }

  try {
    // Gửi tất cả thay đổi thứ tự đến API
    for (const change of reorderChanges.value) {
      await api.patch(
        `/api/hq/approvals/templates/${change.templateId}/seq/${
          change.newIndex + 1
        }`
      );
      console.log(
        `Thay đổi thứ tự mẫu ${change.templateId} thành ${change.newIndex + 1}`
      );
    }

    console.log("Hoàn tất tất cả thay đổi thứ tự");

    // Làm mới thanh bên
    if (templateSidebarRef.value) {
      await templateSidebarRef.value.completeReorder();
    }

    // Khởi tạo lại thông tin thay đổi
    reorderChanges.value = [];
  } catch (error) {
    console.error("Thay đổi thứ tự thất bại:", error);
    toast.error("Thay đổi thứ tự thất bại.");

    // Hoàn tác thanh bên nếu thất bại
    if (templateSidebarRef.value) {
      templateSidebarRef.value.cancelReorder();
    }
  }
};

// Xử lý hủy sắp xếp lại
const handleReorderCancel = () => {
  reorderChanges.value = [];
  if (templateSidebarRef.value) {
    templateSidebarRef.value.cancelReorder();
  }
  console.log("Hủy thay đổi thứ tự");
};

const approvalCounts = ref({
  "Tất cả": 0,
  "Lưu tạm": 0,
  "Đang phê duyệt": 0,
  "Đã phê duyệt": 0,
  "Đã từ chối": 0,
  "Chờ phê duyệt": 0,
  "Sắp phê duyệt": 0,
  "Phê duyệt của tôi": 0,
  "Từ chối của tôi": 0,
  "Chờ hợp tác": 0,
  "Sắp hợp tác": 0,
  "Hợp tác của tôi phê duyệt": 0,
  "Hợp tác của tôi từ chối": 0,
  "Tài liệu tham khảo": 0,
  "Tài liệu nhận": 0,
});

const fetchCounts = async () => {
  const endpoints = {
    "Tất cả": "/api/hq/approvals/list/submitted/all",
    "Lưu tạm": "/api/hq/approvals/list/submitted?status=DRAFT",
    "Đang phê duyệt": "/api/hq/approvals/list/submitted?status=IN_PROGRESS",
    "Đã phê duyệt": "/api/hq/approvals/list/submitted?status=APPROVED",
    "Đã từ chối": "/api/hq/approvals/list/submitted?status=REJECTED",
    "Chờ phê duyệt": "/api/hq/approvals/list/received?status=WAITING",
    "Sắp phê duyệt": "/api/hq/approvals/list/received?status=EXPECTED",
    "Phê duyệt của tôi": "/api/hq/approvals/list/received/my-completed?status=APPROVED",
    "Từ chối của tôi": "/api/hq/approvals/list/received/my-completed?status=REJECTED",
    "Chờ hợp tác": "/api/hq/approvals/list/cooperate?status=WAITING",
    "Sắp hợp tác": "/api/hq/approvals/list/cooperate?status=EXPECTED",
    "Hợp tác của tôi phê duyệt": "/api/hq/approvals/list/cooperate?status=APPROVED",
    "Hợp tác của tôi từ chối": "/api/hq/approvals/list/cooperate?status=REJECTED",
    "Tài liệu tham khảo": "/api/hq/approvals/list/references",
    "Tài liệu nhận": "/api/hq/approvals/list/notifications",
  };
  for (const key in endpoints) {
    try {
      const { data } = await api.get(endpoints[key]);
      approvalCounts.value[key] = data.length;
    } catch {
      approvalCounts.value[key] = 0;
    }
  }
};

// Thêm trình xử lý làm mới số lượng
const handleCountsRefresh = () => {
  console.log("Yêu cầu làm mới số lượng");
  fetchCounts();
};

const fetchApprovalList = async () => {
  const apiGroups = {
    "Trình": {
      "Trình-Tất cả": "/api/hq/approvals/list/submitted/all",
      "Lưu tạm": "/api/hq/approvals/list/submitted?status=DRAFT",
      "Đang phê duyệt": "/api/hq/approvals/list/submitted?status=IN_PROGRESS",
      "Đã phê duyệt": "/api/hq/approvals/list/submitted?status=APPROVED",
      "Đã từ chối": "/api/hq/approvals/list/submitted?status=REJECTED",
    },
    "Tiếp nhận": {
      "Tiếp nhận-Tất cả": "/api/hq/approvals/list/received/all",
      "Phê duyệt-Tất cả": "/api/hq/approvals/list/received/approval/all",
      "Chờ phê duyệt": "/api/hq/approvals/list/received?status=WAITING",
      "Sắp phê duyệt": "/api/hq/approvals/list/received?status=EXPECTED",
      "Đang phê duyệt": "/api/hq/approvals/list/received/in-progress",
      "Đã phê duyệt": "/api/hq/approvals/list/received/approved",
      "Đã từ chối": "/api/hq/approvals/list/received/rejected",
      "Phê duyệt của tôi": "/api/hq/approvals/list/received/my-completed?status=APPROVED",
      "Từ chối của tôi": "/api/hq/approvals/list/received/my-completed?status=REJECTED",
      "Hợp tác-Tất cả": "/api/hq/approvals/list/cooperate/all",
      "Chờ hợp tác": "/api/hq/approvals/list/cooperate?status=WAITING",
      "Sắp hợp tác": "/api/hq/approvals/list/cooperate?status=EXPECTED",
      "Hợp tác của tôi phê duyệt": "/api/hq/approvals/list/cooperate?status=APPROVED",
      "Hợp tác của tôi từ chối": "/api/hq/approvals/list/cooperate?status=REJECTED",
      "Tài liệu tham khảo": "/api/hq/approvals/list/references",
      "Tài liệu nhận": "/api/hq/approvals/list/notifications",
    },
  };

  const apiGroup = apiGroups[mainTab.value];
  if (!apiGroup) {
    console.warn(`Tab chính không hợp lệ: ${mainTab.value}`);
    return;
  }

  let endpointKey;

  // 1. Nếu một tab cụ thể (ví dụ: Đang phê duyệt, Chờ phê duyệt) được chọn, sử dụng tab đó làm khóa API
  if (activeTab.value !== "Tất cả") {
    endpointKey = activeTab.value;
  } else {
    // 2. Nếu tab 'Tất cả' được chọn
    if (mainTab.value === "Trình") {
      endpointKey = "Trình-Tất cả";
    } else {
      // Trong trường hợp tab 'Tiếp nhận', kiểm tra danh mục nào của menu hiện tại
      const isApprovalCategory = [
        "Phê duyệt-Tất cả",
        "Chờ phê duyệt",
        "Sắp phê duyệt",
        "Phê duyệt của tôi",
        "Từ chối của tôi",
      ].includes(activeMenu.value);
      const isCooperationCategory = [
        "Hợp tác-Tất cả",
        "Chờ hợp tác",
        "Sắp hợp tác",
        "Hợp tác của tôi phê duyệt",
        "Hợp tác của tôi từ chối",
      ].includes(activeMenu.value);

      if (isApprovalCategory) {
        endpointKey = "Phê duyệt-Tất cả";
      } else if (isCooperationCategory) {
        endpointKey = "Hợp tác-Tất cả";
      } else {
        // 'Tiếp nhận-Tất cả', 'Tài liệu tham khảo', 'Tài liệu nhận'
        endpointKey = activeMenu.value;
      }
    }
  }

  const url = apiGroup[endpointKey];

  console.log(
    `Đang lấy dữ liệu cho: [${mainTab.value}] ${endpointKey}, URL: ${url}`
  );

  if (url) {
    try {
      const { data } = await api.get(url);
      approvalList.value = data;
    } catch (error) {
      console.error("Lấy danh sách phê duyệt thất bại:", error);
      approvalList.value = [];
    }
  } else {
    approvalList.value = [];
  }
};

const handleRefreshList = () => {
  fetchCounts();
  fetchApprovalList();
};

const handleApprovalSubmitted = (approvalData) => {
  // Chuyển đến trang chi tiết của phê duyệt khi yêu cầu phê duyệt thành công
  console.log("InfoView - nhận được sự kiện approval-submitted!");
  console.log("Hoàn tất gửi phê duyệt, dữ liệu:", approvalData);
  if (approvalData && approvalData.id) {
    console.log(
      "Thử chuyển đến trang chi tiết phê duyệt:",
      `/approval/${approvalData.id}`
    );
    router.push(`/approval/${approvalData.id}`);
  } else {
    console.log("Không có ID phê duyệt nên không chuyển trang");
  }
};

onMounted(() => {
  fetchCounts();

  // Cài đặt tab mặc định khi truy cập trực tiếp đường dẫn /approval
  if (route.path === "/approval" && !route.params.approvalId) {
    // Nếu không có query string, đặt giá trị mặc định
    if (!route.query.tab) {
      activeTab.value = "Tất cả";
      activeMenu.value = "Trình-Tất cả";
      mainTab.value = "Trình";
      currentTabIndex.value = 1;
    }
  }
});

watch(
  () => route.params.approvalId,
  async (newId) => {
    console.log("Tham số router approvalId:", newId);
    approvalId.value = newId;

    // Không lấy thông tin chi tiết nếu đang ở chế độ đăng ký
    if (isRegisterMode.value) {
      console.log("Đang ở chế độ đăng ký, không lấy thông tin chi tiết.");
      approvalDetail.value = null;
      return;
    }

    if (newId) {
      try {
        // Lấy cả nội dung tài liệu và thông tin đường dây phê duyệt
        const [contentResponse, linesResponse] = await Promise.all([
          api.get(`/api/hq/approvals/detail/${newId}/content`),
          api.get(`/api/hq/approvals/detail/${newId}/lines`),
        ]);

        // Nội dung tài liệu
        const documentContent = Array.isArray(contentResponse.data)
          ? contentResponse.data[0]
          : contentResponse.data;

        // Thông tin đường dây phê duyệt
        const approvalLines = linesResponse.data;

        // Kết hợp hai thông tin để tạo approvalDetail
        approvalDetail.value = {
          ...documentContent,
          lines: Array.isArray(approvalLines)
            ? approvalLines
            : approvalLines.line, // Sử dụng .line nếu là đối tượng
        };
        console.log("Đã thiết lập approvalDetail:", approvalDetail.value);
      } catch (error) {
        console.error("Lấy thông tin chi tiết phê duyệt thất bại:", error);
        approvalDetail.value = null;
      }
    } else {
      approvalDetail.value = null;
    }
  },
  { immediate: true }
);

watch(
  [mainTab, activeMenu, activeTab],
  async ([currentMainTab, menu, tab]) => {
    fetchApprovalList();
  },
  { immediate: true }
);

// Xử lý loại tài liệu
const handleDocumentType = (type) => {
  currentDocumentType.value = type;
  console.log("Loại tài liệu nhận từ InfoView:", type);
  // Có thể triển khai logic bổ sung dựa trên loại tài liệu tại đây
};

// Phát hiện thay đổi query string (tab) để cập nhật danh sách/số lượng ngay lập tức
watch(
  () => route.query.tab,
  (newTab) => {
    if (newTab) {
      activeTab.value = newTab;
      fetchApprovalList();
      fetchCounts();
    }
  },
  { immediate: true }
);

// Hủy chế độ đăng ký khi chuyển đến danh sách
watch(
  () => route.path,
  (newPath) => {
    if (newPath === "/approval") {
      isRegistrationMode.value = false;
      approvalId.value = null;
      approvalDetail.value = null;
    }
  },
  { immediate: true }
);
</script>
<style scoped>
.app {
  height: 100vh;
  display: flex;
  flex-direction: column;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
}

.main-container {
  flex: 1;
  display: flex;
  overflow: hidden;
}
</style>
