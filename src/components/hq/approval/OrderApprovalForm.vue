<template>
  <div class="order-approval-form">
    <!-- Chọn tài liệu phê duyệt -->
    <div class="form-section">
      <div class="section-header">
        <h3 class="section-title">{{ sectionTitle }}</h3>
        <button class="add-document-button" @click="handleAddDocument">
          Thêm tài liệu
        </button>
      </div>

      <div class="document-table">
        <table>
          <thead>
            <tr>
              <th v-for="header in documentTableHeaders" :key="header">{{
                header
              }}</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(doc, index) in filteredDocuments" :key="doc.id">
              <td>{{ index + 1 }}</td>
              <td>{{ doc.code }}</td>
              <td v-if="type === 'RETURN'">{{ doc.name }}</td>
              <td>{{ doc.date }}</td>
              <td v-if="type === 'RETURN'">{{ doc.description }}</td>
              <td v-else-if="type !== 'RETURN'">{{ doc.name }}</td>
              <td>{{
                formatCurrency(
                  doc.amount ??
                    doc.quantity * (doc.salePrice || doc.purchasePrice)
                )
              }}</td>
              <td>
                <button class="remove-button" @click="removeDocument(doc.id)">
                  ×
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Nội dung phê duyệt -->
    <div class="form-section">
      <h3 class="section-title">Nội dung phê duyệt</h3>
      <div class="content-form">
        <div class="form-group">
          <label>Tiêu đề</label>
          <input
            type="text"
            v-model="formData.title"
            placeholder="Nhập tiêu đề phê duyệt"
            class="title-input"
            @input="emitFormData"
          />
        </div>
        <div class="form-group form-group-remarks">
          <label>Ghi chú</label>
          <textarea
            v-model="formData.remarks"
            placeholder="Nhập nội dung phê duyệt"
            class="content-textarea"
            maxlength="255"
            @input="updateRemarksCount"
          ></textarea>
          <div class="char-count">{{ remarksLength }}/255</div>
        </div>
      </div>
    </div>

    <!-- Dòng phê duyệt -->
    <div class="form-section">
      <div class="section-header">
        <h3 class="section-title">Dòng phê duyệt</h3>
        <div class="header-buttons">
          <button class="load-template-button" @click="showTemplateModal = true">
            Tải mẫu phê duyệt
          </button>
          <button
            class="add-approver-button"
            @click="showApprovalLineModal = true"
          >
            Thêm người phê duyệt
          </button>
        </div>
      </div>

      <div v-if="formData.approvalLines.length === 0" class="no-approval-line">
        <p>Chưa chỉ định dòng phê duyệt.</p>
        <p>Vui lòng thêm người phê duyệt hoặc tải mẫu.</p>
      </div>

      <div v-else class="approval-line-list approval-line-row">
        <div class="approval-line-left">
          <div class="side-section-title main">Phê duyệt / Hợp tác</div>
          <draggable
            v-model="approvalAndCollaboratorLines"
            group="people"
            item-key="id"
            class="approval-draggable-list"
            :animation="200"
          >
            <template #item="{ element, index }">
              <div class="approval-card" :class="element.type.toLowerCase()">
                <span class="order-num" :class="element.type.toLowerCase()">{{
                  index + 1
                }}</span>
                <span
                  class="circle-initial"
                  :class="element.type.toLowerCase()"
                  >{{ element.name[0] }}</span
                >
                <div class="user-info">
                  <span class="user-name">{{ element.name }}</span>
                  <span class="user-meta"
                    >{{ element.position }} / {{ element.dept }}</span
                  >
                </div>
                <span
                  class="badge"
                  :class="`badge-${element.type.toLowerCase()}`"
                >
                  {{ element.type === "APPROVER" ? "Phê duyệt" : "Hợp tác" }}
                </span>
                <button
                  class="remove-approver"
                  @click="removeApprover(element.id)"
                >
                  ×
                </button>
              </div>
            </template>
          </draggable>
        </div>
        <div class="approval-line-right">
          <div v-if="receiverLines.length > 0" class="approval-side-section">
            <div class="side-section-title receiver">Người nhận</div>
            <div
              v-for="line in receiverLines"
              :key="line.id"
              class="approval-card receiver"
            >
              <span class="circle-initial receiver">{{ line.name[0] }}</span>
              <div class="user-info">
                <span class="user-name">{{ line.name }}</span>
                <span class="user-meta"
                  >{{ line.position }} / {{ line.dept }}</span
                >
              </div>
              <button class="remove-approver" @click="removeApprover(line.id)">
                ×
              </button>
            </div>
          </div>
          <div v-if="referenceLines.length > 0" class="approval-side-section">
            <div class="side-section-title reference">Tham chiếu</div>
            <div
              v-for="line in referenceLines"
              :key="line.id"
              class="approval-card reference"
            >
              <span class="circle-initial reference">{{ line.name[0] }}</span>
              <div class="user-info">
                <span class="user-name">{{ line.name }}</span>
                <span class="user-meta"
                  >{{ line.position }} / {{ line.dept }}</span
                >
              </div>
              <button class="remove-approver" @click="removeApprover(line.id)">
                ×
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Tệp đính kèm -->
    <div class="form-section">
      <div class="section-header">
        <h3 class="section-title">Tệp đính kèm</h3>
        <div class="header-buttons">
          <button class="add-file-button" @click="openFilePicker">
            Thêm tệp
          </button>
          <input
            type="file"
            ref="fileInput"
            multiple
            @change="handleFileSelect"
            style="display: none"
          />
        </div>
      </div>
      <div v-if="formData.files.length === 0" class="no-files-attached">
        <p>Không có tệp đính kèm.</p>
      </div>
      <div v-else class="file-list">
        <div
          v-for="(file, index) in formData.files"
          :key="index"
          class="file-item"
        >
          <div class="file-info">
            <div class="file-icon">📄</div>
            <div class="file-details">
              <div class="file-name">{{ file.name }}</div>
              <div class="file-size">{{ formatFileSize(file.size) }}</div>
            </div>
          </div>
          <div class="file-actions">
            <span class="file-status">Hoàn tất</span>
            <button class="remove-file" @click="removeFile(index)">×</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal chọn tài liệu thống nhất -->
    <UnifiedDocumentList
      v-if="showOrderListModal"
      :type="type"
      :isVisible="showOrderListModal"
      @close="showOrderListModal = false"
      @select-documents="handleSelectDocuments"
    />

    <!-- Modal chỉ định dòng phê duyệt -->
    <ApprovalLineModal
      v-if="showApprovalLineModal"
      :initial-lines="formData.approvalLines"
      @close="showApprovalLineModal = false"
      @confirm="handleApprovalLineConfirm"
    />

    <!-- Modal mẫu phê duyệt -->
    <ApprovalTemplateModal
      v-if="showTemplateModal"
      @close="showTemplateModal = false"
      @select-template="handleSelectTemplate"
    />
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from "vue";
import { useRouter } from "vue-router";
import UnifiedDocumentList from "./modal/UnifiedDocumentList.vue";
import ApprovalLineModal from "./modal/ApprovalLineModal.vue";
import ApprovalTemplateModal from "./modal/ApprovalTemplateModal.vue";
import draggable from "vuedraggable";
import api from "@/lib/api";
import { useAuthStore } from "@/stores/auth";
import { useToast } from "@/composables/useToast";

const toast = useToast();
const router = useRouter();

const props = defineProps({
  type: String,
  files: {
    type: Array,
    default: () => [],
  },
  initialData: {
    type: Object,
    default: null,
  },
  isEditMode: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits([
  "form-data-updated",
  "approval-submitted",
  "document-approve",
  "add-file",
  "remove-file",
  "refresh-list",
]);

const showModal = ref(false);
const showOrderListModal = ref(false);
const showApprovalLineModal = ref(false);
const showTemplateModal = ref(false);
const isSubmitting = ref(false);

// Tham chiếu cho input tệp
const fileInput = ref(null);

const searchQuery = ref("");
const formData = ref({
  title: "",
  remarks: "",
  approvalLines: [],
  files: [],
  approvalDocuments: {
    documentIds: [],
  },
  signUrl: "",
});

// Tự động thiết lập chữ ký người dùng từ authStore
const authStore = useAuthStore();

// Tự động thiết lập chữ ký người dùng khi component được gắn
onMounted(() => {
  if (authStore.userSignUrl) {
    formData.value.signUrl = authStore.userSignUrl;
    emitFormData();
  }
});

const categoryType = computed(() => {
  if (props.type === "PURCHASE_ORDER") {
    return "PURCHASE_ORDER";
  }
  return props.type;
});

const documents = ref([]);

const filteredDocuments = computed(() => {
  if (!searchQuery.value) return documents.value;
  return documents.value.filter((doc) =>
    doc.name.toLowerCase().includes(searchQuery.value.toLowerCase())
  );
});

const formatCurrency = (amount) => {
  return `${amount.toLocaleString()} VNĐ`;
};

const formatFileSize = (bytes) => {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
};

const isImage = (file) => {
  return file.name && file.name.match(/\.(jpeg|jpg|gif|png|bmp|webp)$/i);
};

const addApprover = () => {
  showApprovalLineModal.value = true;
};

const removeApprover = (id) => {
  formData.value.approvalLines = formData.value.approvalLines.filter(
    (line) => line.id !== id
  );
  emitFormData();
};

const removeDocument = (docId) => {
  const docIndex = documents.value.findIndex((doc) => doc.id === docId);
  if (docIndex > -1) {
    documents.value.splice(docIndex, 1);
  }

  const index = formData.value.approvalDocuments.documentIds.indexOf(docId);
  if (index > -1) {
    formData.value.approvalDocuments.documentIds.splice(index, 1);
  }
  emitFormData();
};

const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20MB

const uploadFiles = async (files) => {
  try {
    const formData = new FormData();

    files.forEach((file) => {
      formData.append("files", file);
    });

    formData.append("type", "approval");

    const response = await api.post("/api/upload", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    console.log(response.data);
    return response.data;
  } catch (error) {
    console.error("Tải tệp thất bại:", error);
    throw new Error("Tải tệp thất bại.");
  }
};

const handleFileSelect = (event) => {
  const files = Array.from(event.target.files);
  files.forEach((file) => {
    if (file.size > MAX_FILE_SIZE) {
      toast.error("Chỉ có thể tải lên tệp dưới 20MB.");
      return;
    }
    formData.value.files.push({
      name: file.name,
      size: file.size,
      file: file,
      url: "",
    });
  });
  emitFormData();
};

const extractFilenameFromUrl = (url) => {
  if (!url) return "Không có tên tệp";
  const matches = url.match(/\/([^\/?#]+)(?:\?|#|$)/);
  return matches ? matches[1] : "Không có tên tệp";
};

const handleAddDocument = () => {
  showOrderListModal.value = true;
};

const handleSelectDocuments = (selectedDocuments) => {
  selectedDocuments.forEach((doc) => {
    const existingDoc = documents.value.find(
      (existing) => existing.id === doc.id
    );
    if (!existingDoc) {
      let documentData = {
        id: doc.id,
        code: doc.code,
        date: formatDate(doc.createdAt),
        amount: doc.totalAmount,
      };

      // Ánh xạ các trường khác nhau theo loại phê duyệt
      switch (props.type) {
        case "ORDER":
          documentData.name = doc.franchiseName;
          break;
        case "RETURN":
          documentData.name = doc.name;
          documentData.description = doc.description;
          break;
        case "PURCHASE_ORDER":
          documentData.name = doc.supplierName;
          break;
        default:
          documentData.name = doc.franchiseName || doc.name;
      }

      documents.value.unshift(documentData);
      formData.value.approvalDocuments.documentIds.push(doc.id);
    }
  });
  showOrderListModal.value = false;
  emitFormData();
};

const formatDate = (dateString) => {
  const date = new Date(dateString);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}.${month}.${day}`;
};

const addSelectedDocuments = (selectedDocuments) => {
  selectedDocuments.forEach((doc) => {
    const existingDoc = documents.value.find(
      (existing) => existing.id === doc.id
    );
    if (!existingDoc) {
      const documentName = `${doc.franchiseName} - ${doc.code}`;
      documents.value.unshift({
        id: doc.id,
        name: documentName,
        date: formatDate(doc.createdAt),
        amount: doc.totalAmount,
      });

      formData.value.approvalDocuments.documentIds.push(doc.id);
    }
  });
  emitFormData();
};

const emitFormData = () => {
  emit("form-data-updated", formData.value);
};

watch(
  formData,
  () => {
    emitFormData();
  },
  { deep: true }
);

// Cập nhật dữ liệu biểu mẫu khi initialData thay đổi
watch(
  () => props.initialData,
  (newData) => {
    if (newData) {
      console.log("OrderApprovalForm - nhận được initialData:", newData);
      console.log("OrderApprovalForm - isEditMode:", props.isEditMode);

      // Ở chế độ chỉnh sửa, điền dữ liệu hiện có vào biểu mẫu
      if (props.isEditMode) {
        formData.value = {
          title: newData.title || "",
          remarks: newData.remarks || "",
          approvalLines: newData.approvalLines || [],
          files: newData.files || [],
          approvalDocuments: {
            documentIds: newData.approvalDocuments?.documentIds || [],
            categoryType: newData.approvalDocuments?.categoryType || props.type,
          },
          signUrl: newData.signUrl || "",
        };

        // Nếu có ID tài liệu, lấy thông tin tài liệu
        if (newData.approvalDocuments?.documentIds?.length > 0) {
          fetchDocuments(newData.approvalDocuments.documentIds);
        }
      } else {
        // Ở chế độ đăng ký, giữ logic hiện tại
        formData.value = {
          ...formData.value,
          ...newData,
          approvalDocuments: {
            ...formData.value.approvalDocuments,
            ...newData.approvalDocuments,
          },
        };

        // Nếu có ID tài liệu, lấy thông tin tài liệu
        if (newData.approvalDocuments?.documentIds?.length > 0) {
          fetchDocuments(newData.approvalDocuments.documentIds);
        }
      }
    }
  },
  { immediate: true, deep: true }
);

const initializeForm = () => {
  emitFormData();
};

const updateFormData = (data) => {
  formData.value = { ...data };
};

const handleApprovalLineConfirm = ({
  approvalAndCollaboratorLines,
  receivers,
  references,
}) => {
  const approvalAndCollaboratorList = approvalAndCollaboratorLines.map((u) => ({
    ...u,
    userId: u.id || u.userId,
    type: u.type || (u.approverType ? u.approverType : "APPROVER"),
  }));

  const receiverList = receivers.map((u) => ({
    ...u,
    userId: u.id || u.userId,
    type: u.type || "RECIPIENT",
  }));

  const referenceList = references.map((u) => ({
    ...u,
    userId: u.id || u.userId,
    type: u.type || "REFERENCE",
  }));

  formData.value.approvalLines = [
    ...approvalAndCollaboratorList,
    ...receiverList,
    ...referenceList,
  ];

  showApprovalLineModal.value = false;
};

const approvalAndCollaboratorLines = computed({
  get() {
    return formData.value.approvalLines.filter(
      (line) => line.type === "APPROVER" || line.type === "COOPERATOR"
    );
  },
  set(newValue) {
    const otherLines = formData.value.approvalLines.filter(
      (line) => line.type !== "APPROVER" && line.type !== "COOPERATOR"
    );
    formData.value.approvalLines = [...newValue, ...otherLines];
  },
});

const receiverLines = computed(() =>
  formData.value.approvalLines.filter((line) => line.type === "RECIPIENT")
);

const referenceLines = computed(() =>
  formData.value.approvalLines.filter((line) => line.type === "REFERENCE")
);

const handleSelectTemplate = async (template) => {
  try {
    const { data } = await api.get(
      `/api/hq/approvals/templates/${template.id}`
    );

    formData.value.approvalLines = data.map((line) => ({
      ...line,
      id: line.userId || line.id,
      name: line.userName || line.name,
      position: line.positionName || line.position,
      dept: line.departmentName || line.dept,
      type: line.type,
    }));
  } catch (error) {
    toast.error("Không thể tải thông tin mẫu phê duyệt.");
    console.error(error);
  }
  showTemplateModal.value = false;
};

const remarksLength = computed(() => formData.value.remarks.length);

const updateRemarksCount = () => {
  if (formData.value.remarks.length > 255) {
    formData.value.remarks = formData.value.remarks.slice(0, 255);
  }
};

const handleTempSave = async () => {
  if (isSubmitting.value) return;

  // Tiêu đề là bắt buộc khi lưu tạm
  if (!formData.value.title.trim() || formData.value.title.trim().length < 2) {
    alert("Vui lòng nhập tiêu đề từ 2 ký tự trở lên.");
    return;
  }

  try {
    isSubmitting.value = true;

    // Tải tệp và tạo mảng files
    const uploadedFiles = [];
    for (const file of formData.value.files) {
      const fileSize = file.size ?? (file.file ? file.file.size : 0);
      if (!file.url && file.file) {
        // Chỉ tải lên các tệp mới
        const uploadedUrl = await uploadFiles([file.file]);
        uploadedFiles.push({
          name: file.name,
          url: Array.isArray(uploadedUrl) ? uploadedUrl[0] : uploadedUrl,
          size: fileSize,
        });
      } else {
        // Tệp đã tải lên
        uploadedFiles.push({
          name: file.name,
          url: file.url,
          size: fileSize,
        });
      }
    }

    const approvalLines = [];
    let seq = 1;
    approvalAndCollaboratorLines.value.forEach((line) => {
      approvalLines.push({
        userId: line.userId || line.id,
        seq: seq++,
        type: line.type,
      });
    });
    formData.value.approvalLines
      .filter((line) => line.type === "RECIPIENT" || line.type === "REFERENCE")
      .forEach((line) => {
        approvalLines.push({
          userId: line.userId || line.id,
          seq: 0,
          type: line.type,
        });
      });

    const requestData = {
      title: formData.value.title,
      remarks: formData.value.remarks,
      isRequest: false,
      approvalLines: approvalLines,
      files: uploadedFiles,
      approvalDocuments: {
        ...formData.value.approvalDocuments,
        categoryType: categoryType.value,
      },
    };

    console.log("Dữ liệu gửi lưu tạm:", requestData);

    const response = await api.post("/api/hq/approvals/drafts", requestData);

    if (response.status === 200 || response.status === 201) {
      toast.success("Lưu tạm thành công.");
    }
  } catch (error) {
    console.error("Lưu tạm thất bại:", error);
    toast.error("Lưu tạm thất bại. Vui lòng thử lại.");
  } finally {
    isSubmitting.value = false;
  }
};

const handleSubmit = async () => {
  if (isSubmitting.value) return;

  if (!formData.value.title.trim()) {
    toast.warning("Vui lòng nhập tiêu đề.");
    return;
  }

  if (!formData.value.remarks.trim()) {
    toast.warning("Vui lòng nhập nội dung.");
    return;
  }

  if (formData.value.approvalLines.length === 0) {
    toast.warning("Vui lòng chỉ định dòng phê duyệt.");
    return;
  }

  if (formData.value.approvalDocuments.documentIds.length === 0) {
    toast.warning("Vui lòng chọn tài liệu đơn hàng.");
    return;
  }

  try {
    isSubmitting.value = true;

    // Tải tệp và tạo mảng files
    const uploadedFiles = [];
    for (const file of formData.value.files) {
      const fileSize = file.size ?? (file.file ? file.file.size : 0);
      if (!file.url && file.file) {
        // Chỉ tải lên các tệp mới
        const uploadedUrl = await uploadFiles([file.file]);
        uploadedFiles.push({
          name: file.name,
          url: Array.isArray(uploadedUrl) ? uploadedUrl[0] : uploadedUrl,
          size: fileSize,
        });
      } else {
        // Tệp đã tải lên
        uploadedFiles.push({
          name: file.name,
          url: file.url,
          size: fileSize,
        });
      }
    }

    const approvalLines = [];
    let seq = 1;
    approvalAndCollaboratorLines.value.forEach((line) => {
      approvalLines.push({
        userId: line.userId || line.id,
        seq: seq++,
        type: line.type,
      });
    });
    formData.value.approvalLines
      .filter((line) => line.type === "RECIPIENT" || line.type === "REFERENCE")
      .forEach((line) => {
        approvalLines.push({
          userId: line.userId || line.id,
          seq: 0,
          type: line.type,
        });
      });

    const requestData = {
      title: formData.value.title,
      remarks: formData.value.remarks,
      isRequest: true,
      approvalLines: approvalLines,
      files: uploadedFiles,
      approvalDocuments: {
        ...formData.value.approvalDocuments,
        categoryType: categoryType.value,
      },
    };

    console.log("Dữ liệu gửi:", requestData);

    const response = await api.post("/api/hq/approvals", requestData);

    if (response.status === 200 || response.status === 201) {
      toast.success("Phê duyệt đã được đăng ký.");
      emit("approval-submitted", response.data);

      // Phát sự kiện làm mới danh sách
      emit("refresh-list");

      // Chuyển hướng trực tiếp đến trang chi tiết sau khi đăng ký phê duyệt thành công
      console.log(
        "OrderApprovalForm - Chuyển hướng trực tiếp đến trang chi tiết:",
        `/approval/${response.data.id}`
      );
      router.push(`/approval/${response.data.id}`);
    }
  } catch (error) {
    console.error("Đăng ký phê duyệt thất bại:", error);
    toast.error("Đăng ký phê duyệt thất bại. Vui lòng thử lại.");
  } finally {
    isSubmitting.value = false;
  }
};

const handleApproveDocument = (document) => {
  emit("document-approve", document);
};

// Tiêu đề cột động theo loại phê duyệt
const tableHeaders = computed(() => {
  switch (props.type) {
    case "ORDER":
      return ["Số thứ tự", "Số tài liệu", "Ngày đặt hàng", "Tên cửa hàng", "Số tiền"];
    case "RETURN":
      return ["Số thứ tự", "Số tài liệu", "Ngày trả hàng", "Lý do trả hàng", "Số tiền"];
    case "PURCHASE_ORDER":
      return ["Số thứ tự", "Số tài liệu", "Ngày đặt mua", "Tên nhà cung cấp", "Số tiền"];
    default:
      return ["Số thứ tự", "Số tài liệu", "Ngày tạo", "Người tạo", "Số tiền"];
  }
});

// Tên trường động theo loại phê duyệt
const fieldNames = computed(() => {
  switch (props.type) {
    case "ORDER":
      return {
        dateField: "createdAt",
        nameField: "franchiseName",
        amountField: "totalAmount",
      };
    case "RETURN":
      return {
        dateField: "createdAt",
        nameField: "description",
        amountField: "totalAmount",
      };
    case "PURCHASE_ORDER":
      return {
        dateField: "createdAt",
        nameField: "supplierName",
        amountField: "totalAmount",
      };
    default:
      return {
        dateField: "createdAt",
        nameField: "name",
        amountField: "amount",
      };
  }
});

// Tiêu đề phần theo loại phê duyệt
const sectionTitle = computed(() => {
  switch (props.type) {
    case "ORDER":
      return "Tài liệu đơn hàng";
    case "RETURN":
      return "Tài liệu trả hàng";
    case "PURCHASE_ORDER":
      return "Tài liệu đặt mua";
    default:
      return "Tài liệu phê duyệt";
  }
});

// Tiêu đề bảng tài liệu theo loại phê duyệt
const documentTableHeaders = computed(() => {
  switch (props.type) {
    case "ORDER":
      return ["Số thứ tự", "Số tài liệu", "Ngày tạo", "Tên cửa hàng", "Số tiền"];
    case "RETURN":
      return ["Số thứ tự", "Số tài liệu", "Tên cửa hàng", "Ngày tạo", "Lý do trả hàng", "Số tiền"];
    case "PURCHASE_ORDER":
      return ["Số thứ tự", "Số tài liệu", "Ngày tạo", "Tên nhà cung cấp", "Số tiền"];
    default:
      return ["Số thứ tự", "Số tài liệu", "Ngày tạo", "Người tạo", "Số tiền"];
  }
});

// Mở cửa sổ chọn tệp
const openFilePicker = () => {
  fileInput.value.click();
};

// Xóa tệp
const removeFile = (index) => {
  formData.value.files.splice(index, 1);
  emitFormData();
};

// Lấy thông tin tài liệu bằng ID tài liệu
const fetchDocuments = async (documentIds) => {
  try {
    const promises = documentIds.map(async (id) => {
      // Sử dụng các điểm cuối API khác nhau theo loại phê duyệt
      let endpoint;
      switch (props.type) {
        case "ORDER":
          endpoint = `/api/hq/orders/${id}`;
          break;
        case "RETURN":
          endpoint = `/api/hq/returns/${id}`;
          break;
        case "PURCHASE_ORDER":
          endpoint = `/api/hq/purchases/${id}`;
          break;
        default:
          return null;
      }

      const response = await api.get(endpoint);
      return response.data;
    });

    const fetchedDocuments = await Promise.all(promises);
    const validDocuments = fetchedDocuments.filter((doc) => doc !== null);

    // Thêm vào mảng documents
    validDocuments.forEach((doc) => {
      const existingDoc = documents.value.find(
        (existing) => existing.id === doc.id
      );
      if (!existingDoc) {
        let documentData = {
          id: doc.id || doc.code,
          code: doc.code,
          date: formatDate(doc.createdAt),
          amount: doc.totalAmount,
        };

        // Ánh xạ các trường khác nhau theo loại phê duyệt
        switch (props.type) {
          case "ORDER":
            documentData.name = doc.franchiseName;
            break;
          case "RETURN":
            documentData.name = doc.name;
            documentData.description = doc.description;
            break;
          case "PURCHASE_ORDER":
            documentData.name = doc.supplierName;
            break;
          default:
            documentData.name = doc.franchiseName || doc.name;
        }

        documents.value.push(documentData);
      }
    });
  } catch (error) {
    console.error("Lấy thông tin tài liệu thất bại:", error);
  }
};

defineExpose({
  initializeForm,
  updateFormData,
  getFormData: () => formData.value,
  addSelectedDocuments,
});
</script>

<style scoped>
.order-approval-form {
  display: flex;
  flex-direction: column;
  gap: 40px;
}

.form-section {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 24px;
  margin-bottom: 32px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
}

.header-buttons {
  display: flex;
  gap: 8px;
}

.load-template-button,
.add-approver-button {
  padding: 8px 16px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  background: #fff;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
}

.add-approver-button {
  background: #3b82f6;
  color: white;
  border-color: #3b82f6;
}

.side-section-title.main {
  color: #374151;
  font-weight: 600;
}

/* 문서 검색 */
.document-search {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.search-input-wrapper {
  display: flex;
  gap: 8px;
}

.search-input {
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  width: 200px;
}

.search-button,
.add-document-button {
  padding: 8px 16px;
  background: #3b82f6;
  color: #fff;
  border: 1px solid #3b82f6;
  border-radius: 6px;
  cursor: pointer;
  transition: background 0.2s;
}

.search-button:hover,
.add-document-button:hover {
  background: #2563eb;
  border-color: #2563eb;
}

/* 문서 테이블 */
.document-table {
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  overflow: hidden;
}

.document-table table {
  width: 100%;
  border-collapse: collapse;
}

.document-table th,
.document-table td {
  padding: 12px;
  text-align: left;
  border-bottom: 1px solid #e5e7eb;
  color: #000000;
}

.document-table th {
  background: #f9fafb;
  font-weight: 600;
  color: #000000;
}

.document-table td {
  color: #000000;
}

.document-table tr:hover {
  background-color: #f9fafb;
}

.remove-button {
  background: none;
  border: none;
  color: #ef4444;
  cursor: pointer;
  font-size: 16px;
  padding: 4px;
}

.approve-button {
  background: #3b82f6;
  color: white;
  border: none;
  border-radius: 4px;
  padding: 6px 12px;
  font-size: 12px;
  cursor: pointer;
  margin-right: 8px;
}

.approve-button:hover {
  background: #2563eb;
}

/* 결재 내용 */
.content-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin-top: 32px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-group label {
  font-weight: 500;
  color: #374151;
}

.title-input {
  padding: 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 16px;
}

.textarea-wrapper {
  position: relative;
  width: 100%;
}

.content-textarea {
  padding: 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  min-height: 120px;
  resize: vertical;
  font-family: inherit;
}

.char-count {
  text-align: right;
  font-size: 13px;
  color: #888;
  margin-top: 4px;
  margin-right: 2px;
}

/* 결재선 */
.approval-line-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.approval-line-row {
  display: flex;
  flex-direction: row;
  gap: 32px;
  align-items: flex-start;
}

.approval-line-left {
  flex: 2;
  min-width: 0;
}

.approval-line-right {
  flex: 1;
  min-width: 220px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.approval-side-section {
  margin-bottom: 12px;
}

.approval-card {
  display: flex;
  align-items: center;
  padding: 16px 20px;
  border: 1px solid #f0f0f0;
  border-radius: 12px;
  background-color: #ffffff;
  margin-bottom: 12px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.02);
  position: relative;
}

.order-num {
  font-size: 16px;
  font-weight: 600;
  width: 24px;
}

.order-num.approver {
  color: #3b82f6;
}

.order-num.cooperator {
  color: #ec4899;
}

.circle-initial {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 15px;
  font-weight: 600;
  margin: 0 16px;
}

.circle-initial.approver {
  background-color: #3b82f6;
}

.circle-initial.cooperator {
  background-color: #ec4899;
}

.circle-initial.receiver {
  background-color: #f59e0b;
}

.circle-initial.reference {
  background-color: #8b5cf6;
}

.user-info {
  flex: 1;
}

.user-name {
  font-size: 15px;
  font-weight: 600;
  color: #111827;
}

.user-meta {
  font-size: 13px;
  color: #6b7280;
  margin-top: 2px;
}

.badge {
  font-size: 12px;
  font-weight: 500;
  padding: 4px 8px;
  border-radius: 6px;
  margin-left: 16px;
  display: none; /* 기본 숨김 */
}

.badge-approver {
  background-color: #eff6ff;
  color: #3b82f6;
}

.badge-cooperator {
  background-color: #fdf2f8;
  color: #ec4899;
}

.remove-approver {
  background: none;
  border: none;
  color: #9ca3af;
  font-size: 24px;
  cursor: pointer;
  padding: 0 8px;
}

.side-section-title {
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 8px;
  color: #8b5cf6;
}

.side-section-title.receiver {
  color: #fbbf24;
}

.side-section-title.reference {
  color: #a78bfa;
}

.no-approval-line {
  text-align: center;
  padding: 40px;
  color: #6b7280;
  background: #f9fafb;
  border-radius: 8px;
  margin-top: 16px;
}

.no-approval-line p:first-child {
  font-weight: 600;
  margin-bottom: 8px;
}

.add-file-button {
  padding: 8px 16px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  background: #fff;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
}

.action-buttons {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 16px;
}

.submit-button,
.temp-save-button {
  padding: 12px 24px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.2s ease;
}

.submit-button {
  background: #3b82f6;
  color: white;
  border-color: #3b82f6;
  font-weight: 600;
}

.submit-button:hover:not(:disabled) {
  background: #2563eb;
  border-color: #2563eb;
}

.temp-save-button {
  background: #f3f4f6;
  color: #374151;
}

.temp-save-button:hover:not(:disabled) {
  background: #e5e7eb;
  border-color: #9ca3af;
}

.submit-button:disabled,
.temp-save-button:disabled {
  background: #e5e7eb;
  color: #9ca3af;
  cursor: not-allowed;
  border-color: #d1d5db;
}

/* 발주 모달 플레이스홀더 스타일 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  border-radius: 8px;
  max-width: 500px;
  width: 90%;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #e5e7eb;
}

.modal-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #1f2937;
}

.modal-header button {
  background: none;
  border: none;
  font-size: 24px;
  color: #6b7280;
  cursor: pointer;
  padding: 0;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-header button:hover {
  color: #374151;
}

.modal-body {
  padding: 24px;
  text-align: center;
  color: #6b7280;
}

/* 파일 첨부 */
.file-item {
  display: flex;
  align-items: center;
  padding: 10px 12px;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  margin-bottom: 8px;
  background: #f9fafb;
}

.file-info {
  display: flex;
  align-items: center;
  flex: 1;
}

.file-icon {
  font-size: 24px;
  margin-right: 12px;
}

.file-details {
  display: flex;
  flex-direction: column;
}

.file-name {
  font-size: 14px;
  font-weight: 500;
  color: #111827;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 300px; /* ← 길이 제한 */
}

.file-size {
  font-size: 12px;
  color: #6b7280;
  margin-top: 4px;
}

.file-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.file-status {
  font-size: 12px;
  color: #10b981; /* green */
  font-weight: 600;
}

.remove-file {
  background: none;
  border: none;
  color: #ef4444;
  cursor: pointer;
  font-size: 16px;
}

.cancel-button {
  padding: 12px 24px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.2s ease;
  background: none;
  color: #374151;
}

.cancel-button:hover:not(:disabled) {
  background: #e5e7eb;
  border-color: #9ca3af;
}
</style>
