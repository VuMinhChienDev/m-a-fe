<template>
  <div class="info-form">
    <div class="approval-form-container">
      <!-- Component chọn loại phê duyệt -->
      <ApprovalTypeSelector
        @type-selected="handleTypeSelected"
        :initial-type="selectedType"
      />

      <!-- Component biểu mẫu theo loại đã chọn -->
      <OrderApprovalForm
        v-if="selectedType === 'ORDER'"
        type="ORDER"
        ref="orderFormRef"
        :initial-data="editData"
        :is-edit-mode="!!props.approvalId"
        @form-data-updated="handleFormDataUpdated"
        @add-document="handleAddDocument"
      />

      <OrderApprovalForm
        v-if="selectedType === 'RETURN'"
        type="RETURN"
        ref="returnFormRef"
        :initial-data="editData"
        :is-edit-mode="!!props.approvalId"
        @form-data-updated="handleFormDataUpdated"
        @add-document="handleAddDocument"
      />

      <OrderApprovalForm
        v-if="selectedType === 'PURCHASE'"
        type="PURCHASE_ORDER"
        ref="purchaseFormRef"
        :initial-data="editData"
        :is-edit-mode="!!props.approvalId"
        @form-data-updated="handleFormDataUpdated"
        @add-document="handleAddDocument"
      />

      <!-- Nút gửi -->
      <div class="form-actions">
        <button class="cancel-button" @click="handleCancel"> Hủy </button>
        <div class="action-buttons-right">
          <button
            class="temp-save-button"
            @click="handleTempSave"
            :disabled="isSubmitting"
          >
            Lưu tạm
          </button>
          <button
            class="submit-button"
            @click="submitApproval"
            :disabled="isSubmitting"
          >
            {{
              isSubmitting
                ? "Đang xử lý..."
                : props.approvalId
                ? "Đăng ký"
                : "Yêu cầu phê duyệt"
            }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick } from "vue";
import ApprovalTypeSelector from "./ApprovalTypeSelector.vue";
import OrderApprovalForm from "./OrderApprovalForm.vue";
import { useToast } from "@/composables/useToast";
import api from "@/lib/api";
import { useAuthStore } from "@/stores/auth";
import { useRouter } from "vue-router";

const showToast = useToast();
const authStore = useAuthStore();
const router = useRouter();

const emit = defineEmits([
  "submit",
  "cancel",
  "approval-submitted",
  "counts-refresh",
  "draft-saved",
  "refresh-list",
]);

const props = defineProps({
  selectedTemplate: { type: Object, default: null },
  approvalId: { type: [String, Number], default: null },
});

// Quản lý trạng thái
const selectedType = ref("ORDER");
const isSubmitting = ref(false);
const editData = ref(null);

// Tham chiếu biểu mẫu
const orderFormRef = ref(null);
const returnFormRef = ref(null);
const purchaseFormRef = ref(null);

// Dữ liệu biểu mẫu thống nhất
const formData = ref({
  title: "",
  remarks: "",
  isRequest: true,
  approvalLines: [],
  files: [],
  approvalDocuments: {
    categoryType: "ORDER",
    documentIds: [],
  },
  signUrl: "",
  // Các trường bổ sung
  returnReason: "",
  detailedReason: "",
  supplierName: "",
  contractStartDate: "",
  contractEndDate: "",
  contractTerms: "",
});

// Xử lý thay đổi loại phê duyệt
const handleTypeSelected = (type) => {
  selectedType.value = type;
  formData.value.approvalDocuments.categoryType = type;

  // Đặt lại dữ liệu biểu mẫu
  resetFormData();

  // Khởi tạo lại component biểu mẫu tương ứng
  nextTick(() => {
    const currentFormRef = getCurrentFormRef();
    if (currentFormRef && currentFormRef.initializeForm) {
      currentFormRef.initializeForm();
    }
  });
};

// Lấy tham chiếu biểu mẫu hiện tại
const getCurrentFormRef = () => {
  switch (selectedType.value) {
    case "ORDER":
      return orderFormRef.value;
    case "RETURN":
      return returnFormRef.value;
    case "PURCHASE":
      return purchaseFormRef.value;
    default:
      return null;
  }
};

// Xử lý cập nhật dữ liệu biểu mẫu
const handleFormDataUpdated = (data) => {
  // Gộp dữ liệu theo loại đã chọn
  formData.value = {
    ...formData.value,
    ...data,
    approvalDocuments: {
      ...formData.value.approvalDocuments,
      ...data.approvalDocuments,
    },
  };
};

// Xử lý thêm tài liệu
const handleAddDocument = () => {
  // Gọi hàm thêm tài liệu của component biểu mẫu hiện tại
  const currentFormRef = getCurrentFormRef();
  if (currentFormRef && currentFormRef.handleAddDocument) {
    currentFormRef.handleAddDocument();
  }
};

// Đặt lại dữ liệu biểu mẫu
const resetFormData = () => {
  formData.value = {
    title: "",
    remarks: "",
    isRequest: true,
    approvalLines: [],
    files: [],
    approvalDocuments: {
      categoryType: selectedType.value,
      documentIds: [],
    },
    signUrl: "",
    returnReason: "",
    detailedReason: "",
    supplierName: "",
    contractStartDate: "",
    contractEndDate: "",
    contractTerms: "",
  };
};

const processAndSubmit = async (isRequest) => {
  const currentFormRef = getCurrentFormRef();
  if (currentFormRef && currentFormRef.getFormData) {
    const currentFormData = currentFormRef.getFormData();
    // Chỉ gộp dữ liệu nếu tiêu đề không trống
    if (currentFormData.title && currentFormData.title.trim()) {
      formData.value.title = currentFormData.title;
    }
    formData.value = {
      ...formData.value,
      ...currentFormData,
      title: formData.value.title || currentFormData.title || "",
    };
    formData.value.approvalDocuments = { ...currentFormData.approvalDocuments };
  }

  if (isRequest) {
    if (
      !formData.value.title.trim() ||
      formData.value.title.trim().length < 2
    ) {
      showToast.error("Vui lòng nhập tiêu đề tối thiểu 2 ký tự.");
      return;
    }

    if (formData.value.approvalLines.length === 0) {
      showToast.error("Vui lòng thiết lập tuyến phê duyệt.");
      return;
    }

    if (formData.value.approvalDocuments.documentIds.length === 0) {
      showToast.error("Vui lòng đính kèm tài liệu phê duyệt.");
      return;
    }

    if (formData.value.signUrl === null || formData.value.signUrl === "") {
      showToast.error("Vui lòng đăng ký chữ ký.");
      return;
    }
  } else {
    // Lưu tạm cũng yêu cầu tiêu đề, tuyến phê duyệt và tài liệu phê duyệt
    if (
      !formData.value.title.trim() ||
      formData.value.title.trim().length < 2
    ) {
      showToast.error("Vui lòng nhập tiêu đề tối thiểu 2 ký tự.");
      return;
    }
    if (
      !formData.value.approvalLines ||
      formData.value.approvalLines.length === 0
    ) {
      showToast.error("Vui lòng thiết lập tuyến phê duyệt.");
      return;
    }
    if (
      !formData.value.approvalDocuments.documentIds ||
      formData.value.approvalDocuments.documentIds.length === 0
    ) {
      showToast.error("Vui lòng đính kèm tài liệu phê duyệt.");
      return;
    }
  }

  isSubmitting.value = true;

  try {
    const uploadedFiles = [];
    for (const fileData of formData.value.files) {
      if (fileData.file) {
        const uploadedUrl = await uploadFile(fileData.file);
        uploadedFiles.push({
          name: fileData.name,
          url: uploadedUrl,
        });
      }
    }

    const requestData = {
      title: formData.value.title,
      remarks: formData.value.remarks,
      isRequest: isRequest,
      approvalLines: (() => {
        const approvalLines = [];
        let seq = 1;
        formData.value.approvalLines.forEach((line) => {
          approvalLines.push({
            userId: line.userId || line.id,
            seq: seq++,
            type: line.type,
          });
        });
        return approvalLines.length > 0 ? approvalLines : null;
      })(),
      files: uploadedFiles,
      approvalDocuments: {
        categoryType:
          selectedType.value === "PURCHASE"
            ? "PURCHASE_ORDER"
            : selectedType.value,
        documentIds:
          formData.value.approvalDocuments.documentIds.length > 0
            ? formData.value.approvalDocuments.documentIds
            : null,
      },
      returnReason: formData.value.returnReason,
      detailedReason: formData.value.detailedReason,
      supplierName: formData.value.supplierName,
      contractStartDate: formData.value.contractStartDate,
      contractEndDate: formData.value.contractEndDate,
      contractTerms: formData.value.contractTerms,
    };

    // Gửi yêu cầu PUT trong chế độ chỉnh sửa, POST trong chế độ đăng ký
    let response;
    if (props.approvalId) {
      // Chế độ chỉnh sửa
      if (isRequest) {
        // Đăng ký phê duyệt: POST /api/hq/approvals/{id}/request
        response = await api.post(
          `/api/hq/approvals/${props.approvalId}/request`,
          requestData
        );
      } else {
        // Lưu tạm: PUT /api/hq/approvals/{id}/draft
        response = await api.put(
          `/api/hq/approvals/${props.approvalId}/draft`,
          requestData
        );
      }
    } else {
      // Chế độ đăng ký
      if (isRequest) {
        // Yêu cầu phê duyệt: POST /api/hq/approvals
        response = await api.post("/api/hq/approvals", requestData);
      } else {
        // Lưu tạm: POST /api/hq/approvals/drafts
        const draftRequestData = {
          title: formData.value.title,
          remarks: formData.value.remarks,
          isRequest: false,
          categoryType:
            selectedType.value === "PURCHASE"
              ? "PURCHASE_ORDER"
              : selectedType.value,
          approvalDocumentId:
            formData.value.approvalDocuments.documentIds.length > 0
              ? formData.value.approvalDocuments.documentIds
              : null,
          approvalLines:
            formData.value.approvalLines.length > 0
              ? formData.value.approvalLines.map((line, idx) => ({
                  userId: line.userId || line.id,
                  seq: idx + 1,
                  type: line.type,
                }))
              : null,
          files: uploadedFiles,
        };
        response = await api.post("/api/hq/approvals/drafts", draftRequestData);
      }
    }

    console.log("Phản hồi đăng ký/chỉnh sửa phê duyệt:", response.data);
    console.log("ID phê duyệt:", response.data?.data?.id);

    if (response.status === 200 || response.status === 201) {
      showToast.success(
        props.approvalId
          ? isRequest
            ? "Yêu cầu phê duyệt đã được chỉnh sửa thành công."
            : "Đã lưu tạm."
          : isRequest
          ? "Yêu cầu phê duyệt đã được đăng ký thành công."
          : "Đã lưu tạm."
      );
      resetFormData();

      // Phát sự kiện làm mới số lượng
      emit("counts-refresh");

      if (isRequest && response.data?.data?.id) {
        // Thành công yêu cầu phê duyệt, truyền ID phê duyệt đã tạo
        emit("approval-submitted", response.data.data);
        emit("refresh-list");
      } else {
        // Lưu tạm hoặc không có ID, kết thúc chế độ đăng ký
        console.log("Lưu tạm hoặc không có ID, kết thúc chế độ đăng ký");
        emit("draft-saved");
        // Chuyển đến đường dẫn /approval sau khi lưu tạm thành công
        router.push("/approval");
      }
    } else {
      throw new Error(
        props.approvalId
          ? isRequest
            ? "Chỉnh sửa yêu cầu phê duyệt thất bại."
            : "Lưu tạm thất bại."
          : isRequest
          ? "Đăng ký yêu cầu phê duyệt thất bại."
          : "Lưu tạm thất bại."
      );
    }
  } catch (error) {
    console.error("Lỗi:", error);
    showToast.error(
      (isRequest ? "Đăng ký yêu cầu phê duyệt" : "Lưu tạm") + " gặp lỗi."
    );
  } finally {
    isSubmitting.value = false;
  }
};

const submitApproval = async () => {
  await processAndSubmit(true);
};

const handleTempSave = async () => {
  await processAndSubmit(false);
};

const uploadFile = async (file) => {
  const formData = new FormData();
  formData.append("files", file);
  formData.append("type", "approval");
  const response = await api.post("/api/upload", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  if (response.status === 200 || response.status === 201) {
    return response.data[0];
  } else {
    throw new Error("Tải tệp thất bại.");
  }
};

const handleCancel = () => {
  console.log("Nút hủy được nhấn");
  console.log("Chuyển hướng trực tiếp bằng window.location.href: /approval?tab=Tất cả");
  window.location.href = "/approval?tab=Tất cả";
};

// Khởi tạo khi component được mount
onMounted(async () => {
  if (props.approvalId) {
    try {
      // Tải dữ liệu lưu tạm
      const response = await api.get(
        `/api/hq/approvals/draft/${props.approvalId}`
      );
      if (response.status === 200 && response.data?.data) {
        editData.value = response.data.data;
        // Đồng bộ loại phê duyệt
        const categoryType = editData.value.approvalDocuments?.categoryType;
        if (categoryType) {
          selectedType.value =
            categoryType === "PURCHASE_ORDER" ? "PURCHASE" : categoryType;
        }
        console.log("Dữ liệu tài liệu phê duyệt cần chỉnh sửa:", editData.value);
      }
    } catch (error) {
      console.error("Tải dữ liệu lưu tạm thất bại:", error);
      showToast.error("Không thể tải dữ liệu lưu tạm.");
    }
  }

  // Thiết lập ID tài liệu ban đầu
  formData.value.approvalDocuments.documentIds = [1, 2];

  // Khởi tạo biểu mẫu đầu tiên
  nextTick(() => {
    if (orderFormRef.value && orderFormRef.value.initializeForm) {
      orderFormRef.value.initializeForm();
    }
  });
});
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

.approval-form-container {
  max-width: 1000px;
  margin: 0 auto;
}

/* 제출 버튼 */
.form-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 20px;
}

.action-buttons-right {
  display: flex;
  gap: 8px;
}

.cancel-button,
.submit-button,
.temp-save-button {
  padding: 8px 16px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  cursor: pointer;
}

.cancel-button {
  background: none;
  color: #6b7280;
}

.temp-save-button {
  background: #fff;
  color: #3b82f6;
  border-color: #3b82f6;
}

.submit-button {
  background: #3b82f6;
  color: white;
  border-color: #3b82f6;
}

.submit-button:disabled {
  background: #e5e7eb;
  border-color: #d1d5db;
  cursor: not-allowed;
}
</style>
