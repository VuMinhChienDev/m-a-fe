<template>
  <!-- Lớp phủ Modal -->
  <div class="modal-overlay" @click="handleCloseModal">
    <div class="modal-container" @click.stop>
      <!-- Tiêu đề Modal -->
      <div class="modal-header">
        <h3 class="modal-title">{{
          props.isEditMode ? "Chỉnh sửa phê duyệt" : "Đăng ký phê duyệt"
        }}</h3>
        <button class="close-button" @click="handleCloseModal">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      <!-- Nội dung Modal -->
      <div class="modal-body">
        <div class="order-approval-form">
          <!-- Chọn tài liệu phê duyệt -->
          <div class="form-section">
            <div class="section-header">
              <h3 class="section-title">{{ sectionTitle }}</h3>
              <button class="add-document-button" @click="handleAddDocument"
                >Thêm tài liệu</button
              >
            </div>

            <div class="document-table">
              <table>
                <thead>
                  <tr>
                    <th>STT</th>
                    <th>Mã tài liệu</th>
                    <th>Tên cửa hàng</th>
                    <th>Ngày tạo</th>
                    <th>Số tiền</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="(doc, index) in documentDetails"
                    :key="doc.id || index"
                  >
                    <td>{{ index + 1 }}</td>
                    <td>{{ doc.documentNo || doc.code || "-" }}</td>
                    <td>{{ doc.franchiseName || doc.name || "-" }}</td>
                    <td>{{ doc.createdAt || doc.date || "-" }}</td>
                    <td>{{ formatCurrency(doc.amount || doc.totalAmount) }}</td>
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
                />
              </div>
              <div class="form-group">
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

          <!-- Tuyến phê duyệt -->
          <div class="form-section">
            <div class="section-header">
              <h3 class="section-title">Tuyến phê duyệt</h3>
              <div class="header-buttons">
                <button
                  class="load-template-button"
                  @click="showTemplateModal = true"
                  >Tải mẫu tuyến phê duyệt</button
                >
                <button
                  class="add-approver-button"
                  @click="showApprovalLineModal = true"
                >
                  Thêm người phê duyệt
                </button>
              </div>
            </div>

            <div
              v-if="formData.approvalLines.length === 0"
              class="no-approval-line"
            >
              <p>Chưa có tuyến phê duyệt được chỉ định.</p>
              <p>Vui lòng thêm người phê duyệt hoặc tải mẫu.</p>
            </div>

            <div v-else class="approval-line-list approval-line-row">
              <div class="approval-line-left">
                <div class="side-section-title main">Phê duyệt / Hỗ trợ</div>
                <draggable
                  v-model="approvalAndCollaboratorLines"
                  group="people"
                  item-key="id"
                  class="approval-draggable-list"
                  :animation="200"
                >
                  <template #item="{ element, index }">
                    <div
                      class="approval-card"
                      :class="element.type.toLowerCase()"
                    >
                      <span
                        class="order-num"
                        :class="element.type.toLowerCase()"
                        >{{ index + 1 }}</span
                      >
                      <span
                        class="circle-initial"
                        :class="element.type.toLowerCase()"
                        >{{ element.name ? element.name[0] : "-" }}</span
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
                        {{ element.type === "APPROVER" ? "Phê duyệt" : "Hỗ trợ" }}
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
                <div
                  v-if="receiverLines.length > 0"
                  class="approval-side-section"
                >
                  <div class="side-section-title receiver">Người nhận</div>
                  <div
                    v-for="line in receiverLines"
                    :key="line.id"
                    class="approval-card receiver"
                  >
                    <span class="circle-initial receiver">{{
                      line.name ? line.name[0] : "-"
                    }}</span>
                    <div class="user-info">
                      <span class="user-name">{{ line.name }}</span>
                      <span class="user-meta"
                        >{{ line.position }} / {{ line.dept }}</span
                      >
                    </div>
                    <button
                      class="remove-approver"
                      @click="removeApprover(line.id)"
                    >
                      ×
                    </button>
                  </div>
                </div>
                <div
                  v-if="referenceLines.length > 0"
                  class="approval-side-section"
                >
                  <div class="side-section-title reference">Tham chiếu</div>
                  <div
                    v-for="line in referenceLines"
                    :key="line.id"
                    class="approval-card reference"
                  >
                    <span class="circle-initial reference">{{
                      line.name ? line.name[0] : "-"
                    }}</span>
                    <div class="user-info">
                      <span class="user-name">{{ line.name }}</span>
                      <span class="user-meta"
                        >{{ line.position }} / {{ line.dept }}</span
                      >
                    </div>
                    <button
                      class="remove-approver"
                      @click="removeApprover(line.id)"
                    >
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
              <p>Không có tệp nào được đính kèm.</p>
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
                    <div class="file-size">
                      <template
                        v-if="file.size !== undefined && file.size !== null"
                      >
                        {{ formatFileSize(file.size) }}
                      </template>
                      <template v-else>
                        <span>-</span>
                      </template>
                    </div>
                  </div>
                </div>
                <div class="file-actions">
                  <span class="file-status">Hoàn tất</span>
                  <button class="remove-file" @click="removeFile(index)"
                    >×</button
                  >
                </div>
              </div>
            </div>
          </div>

          <!-- Khu vực nút lưu/đăng ký -->
          <div class="action-buttons">
            <!-- Chế độ tái nộp chỉ hiển thị nút tái nộp -->
            <template v-if="props.isResubmitMode">
              <button
                class="register-button"
                @click="handleResubmit"
                :disabled="isSubmitting"
              >
                Tái nộp
              </button>
            </template>
            <!-- Chế độ chỉnh sửa thông thường hiển thị nút chỉnh sửa/đăng ký/xóa -->
            <template v-else>
              <button
                class="edit-button"
                @click="handleEdit"
                :disabled="isSubmitting"
              >
                Chỉnh sửa
              </button>
              <button
                class="register-button"
                @click="handleRegister"
                :disabled="isSubmitting"
              >
                Đăng ký
              </button>
              <button
                class="delete-button"
                @click="showDeleteModal = true"
                :disabled="isSubmitting"
              >
                Xóa
              </button>
            </template>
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

    <!-- Modal chỉ định tuyến phê duyệt -->
    <ApprovalLineModal
      v-if="showApprovalLineModal"
      :initial-lines="formData.approvalLines"
      @close="showApprovalLineModal = false"
      @confirm="handleApprovalLineConfirm"
    />

    <!-- Modal mẫu tuyến phê duyệt -->
    <ApprovalTemplateModal
      v-if="showTemplateModal"
      @close="showTemplateModal = false"
      @select-template="handleSelectTemplate"
    />

    <!-- Modal xác nhận xóa -->
    <div v-if="showDeleteModal" class="modal-overlay" style="z-index: 3000">
      <div class="modal-content">
        <div class="modal-header">
          <h3>Xóa phê duyệt lưu tạm</h3>
          <button class="close-button" @click="showDeleteModal = false">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
        <div class="modal-body">
          <p>Bạn có chắc chắn muốn xóa phê duyệt lưu tạm này không?</p>
        </div>
        <div class="modal-footer">
          <button class="cancel-button" @click="showDeleteModal = false"
            >Hủy</button
          >
          <button class="confirm-delete-button" @click="confirmDelete"
            >Xóa</button
          >
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, nextTick } from "vue";
import UnifiedDocumentList from "./modal/UnifiedDocumentList.vue";
import ApprovalLineModal from "./modal/ApprovalLineModal.vue";
import ApprovalTemplateModal from "./modal/ApprovalTemplateModal.vue";
import draggable from "vuedraggable";
import api from "@/lib/api";
import { useAuthStore } from "@/stores/auth";
import { useRouter } from "vue-router";
import { useToast } from "@/composables/useToast";

const toast = useToast();

const props = defineProps({
  type: String,
  approvalId: {
    type: [String, Number],
    default: null,
  },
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
  isResubmitMode: {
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
  "close",
  "refresh-list",
]);

const showModal = ref(false);
const showOrderListModal = ref(false);
const showApprovalLineModal = ref(false);
const showTemplateModal = ref(false);
const isSubmitting = ref(false);
const showDeleteModal = ref(false);

// Tham chiếu cho input file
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

// Khi component được mount, thiết lập chữ ký người dùng
onMounted(async () => {
  console.log("[ApprovalEdit] mounted, props:", { ...props });

  // Nếu ở chế độ chỉnh sửa và có approvalId, tải dữ liệu hiện có
  if (props.isEditMode && props.approvalId) {
    try {
      // Sử dụng API re-draft cho chế độ tái nộp, nếu không thì dùng draft API
      const endpoint = props.isResubmitMode
        ? `/api/hq/approvals/re-draft/${props.approvalId}`
        : `/api/hq/approvals/draft/${props.approvalId}`;

      console.log(
        "[ApprovalEdit] API endpoint:",
        endpoint,
        "isResubmitMode:",
        props.isResubmitMode
      );

      const response = await api.get(endpoint);
      console.log(response);
      if (response.status === 200 && response.data) {
        const approvalData = response.data;
        formData.value = {
          title: approvalData.title || "",
          remarks: approvalData.remarks || "",
          approvalLines: (approvalData.lines || []).map((line) => ({
            ...line,
            name: line.approverName || line.name,
            dept: line.deptName || line.dept,
            position: line.positionName || line.position,
          })),
          files: (approvalData.files || []).map((f) => ({
            name: f.name || f.fileName,
            url: f.url,
            size: f.size,
          })),
          approvalDocuments: {
            documentIds: Array.isArray(approvalData.approvalDocuments)
              ? approvalData.approvalDocuments.map((doc) => doc.documentId)
              : [],
            categoryType: approvalData.categoryType || props.type,
          },
          signUrl: approvalData.signUrl || "",
        };
        await nextTick();
        emitFormData();

        // Nếu có ID tài liệu, lấy thông tin tài liệu
        if (
          Array.isArray(approvalData.approvalDocuments) &&
          approvalData.approvalDocuments.length > 0
        ) {
          // Gán trực tiếp nếu thông tin tài liệu đã có dạng mảng
          documents.value = approvalData.approvalDocuments.map((doc) => ({
            ...doc,
            date: formatDate(doc.createdAt),
            createdAt: formatDate(doc.createdAt),
            name: doc.franchiseName || doc.name,
            amount: doc.amount || doc.totalAmount,
            code: doc.documentNo || doc.code,
          }));
        }
      }
    } catch (error) {
      console.error("Tải dữ liệu phê duyệt thất bại:", error);
    }
  }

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
  if (!amount && amount !== 0) return "-";
  return `₫${parseInt(amount, 10).toLocaleString("vi-VN")}`;
};

const formatFileSize = (bytes) => {
  if (!bytes || isNaN(bytes)) return "-";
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
    console.log("[uploadFiles] Đang thử tải lên tệp:", files);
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
    console.log("[uploadFiles] Phản hồi từ server:", response);
    if (!response.data || response.status >= 400) {
      throw new Error(
        "Lỗi phản hồi server: " + (response.data?.message || response.status)
      );
    }
    return response.data;
  } catch (error) {
    console.error("Tải tệp thất bại:", error, error?.response);
    toast.error(
      "Tải tệp thất bại. " +
        (error?.response?.data?.message || error.message)
    );
    throw new Error(
      "Tải tệp thất bại. " +
        (error?.response?.data?.message || error.message)
    );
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
        createdAt: formatDate(doc.createdAt),
        amount: doc.totalAmount,
      };

      // Ánh xạ các trường theo loại phê duyệt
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

// Cập nhật formData khi initialData thay đổi
watch(
  () => props.initialData,
  (newData) => {
    console.log("[ApprovalEdit] initialData changed, props:", { ...props });
    if (newData) {
      // Ở chế độ chỉnh sửa, điền dữ liệu hiện có vào form
      if (props.isEditMode) {
        formData.value = {
          title: newData.title || "",
          remarks: newData.remarks || "",
          approvalLines: (newData.lines || []).map((line) => ({
            ...line,
            name: line.approverName || line.name,
            dept: line.deptName || line.dept,
            position: line.positionName || line.position,
          })),
          files: (newData.files || []).map((f) => ({
            name: f.name || f.fileName,
            url: f.url,
            size: f.size,
          })),
          approvalDocuments: {
            documentIds: Array.isArray(newData.approvalDocuments)
              ? newData.approvalDocuments.map((doc) => doc.documentId)
              : [],
            categoryType: newData.categoryType || props.type,
          },
          signUrl: newData.signUrl || "",
        };

        // Nếu có ID tài liệu, lấy thông tin tài liệu
        if (
          Array.isArray(newData.approvalDocuments) &&
          newData.approvalDocuments.length > 0
        ) {
          fetchDocuments(
            newData.approvalDocuments.map((doc) => doc.documentId)
          );
        }
      } else {
        // Ở chế độ đăng ký, giữ nguyên logic hiện tại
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
    toast.error("Không thể tải thông tin mẫu tuyến phê duyệt.");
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

const router = useRouter();

const handleEdit = async () => {
  if (isSubmitting.value) return;

  // Tiêu đề, tuyến phê duyệt và tài liệu phê duyệt là bắt buộc
  if (!formData.value.title || !formData.value.title.trim()) {
    toast.error("Vui lòng nhập tiêu đề.");
    return;
  }
  if (
    !formData.value.approvalLines ||
    formData.value.approvalLines.length === 0
  ) {
    toast.error("Vui lòng chỉ định tuyến phê duyệt.");
    return;
  }
  if (
    !formData.value.approvalDocuments ||
    !formData.value.approvalDocuments.documentIds ||
    formData.value.approvalDocuments.documentIds.length === 0
  ) {
    toast.error("Vui lòng chọn tài liệu đơn hàng.");
    return;
  }

  try {
    isSubmitting.value = true;

    // Tải lên tệp và tạo mảng files
    const uploadedFiles = [];
    for (const file of formData.value.files) {
      if (!file.url && file.file) {
        const uploadedUrlArr = await uploadFiles([file.file]);
        const uploadedUrl = Array.isArray(uploadedUrlArr)
          ? uploadedUrlArr[0]
          : uploadedUrlArr;
        uploadedFiles.push({
          name: file.name,
          url: uploadedUrl,
          size: file.size,
        });
      } else if (file.url) {
        uploadedFiles.push({
          name: file.name,
          url: file.url,
          size: file.size,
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

    console.log("Dữ liệu lưu tạm gửi đi:", requestData);

    const response = await api.put(
      `/api/hq/approvals/${props.approvalId}`,
      requestData
    );

    if (
      (response.status === 200 ||
        response.status === 201 ||
        response.status === 204) &&
      response.data &&
      response.data.success
    ) {
      toast.success("Lưu tạm thành công.");
      emit("approval-submitted", response.data);
      router.push("/approval?tab=Tất cả");
    }
  } catch (error) {
    console.error("Lưu tạm thất bại:", error);
    toast.error("Lưu tạm thất bại. Vui lòng thử lại.");
  } finally {
    isSubmitting.value = false;
  }
};

const handleRegister = async () => {
  if (isSubmitting.value) return;

  // Kiểm tra formData để debug
  console.log(
    "handleRegister formData:",
    JSON.parse(JSON.stringify(formData.value))
  );

  if (!formData.value.title || !formData.value.title.trim()) {
    toast.error("Vui lòng nhập tiêu đề.");
    return;
  }
  if (
    !formData.value.approvalLines ||
    formData.value.approvalLines.length === 0
  ) {
    toast.error("Vui lòng chỉ định tuyến phê duyệt.");
    return;
  }
  if (
    !formData.value.approvalDocuments ||
    !formData.value.approvalDocuments.documentIds ||
    formData.value.approvalDocuments.documentIds.length === 0
  ) {
    toast.error("Vui lòng chọn tài liệu đơn hàng.");
    return;
  }

  try {
    isSubmitting.value = true;

    // Tải lên tệp và tạo mảng files
    const uploadedFiles = [];
    for (const file of formData.value.files) {
      if (!file.url && file.file) {
        // Chỉ tải lên các tệp mới
        const uploadedUrl = await uploadFiles([file.file]);
        uploadedFiles.push({
          name: file.name,
          url: uploadedUrl[0],
          size: file.size,
        });
      } else {
        // Tệp đã tải lên
        uploadedFiles.push({
          name: file.name,
          url: file.url,
          size: file.size,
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
        categoryType: formData.value.approvalDocuments.categoryType,
        documentIds: formData.value.approvalDocuments.documentIds,
      },
    };

    console.log("Dữ liệu đăng ký PATCH:", requestData);

    // Gửi yêu cầu PUT
    const response = await api.put(
      `/api/hq/approvals/${props.approvalId}`,
      requestData
    );

    if (
      (response.status === 200 ||
        response.status === 201 ||
        response.status === 204) &&
      response.data &&
      response.data.success
    ) {
      const message = props.isEditMode
        ? "Phê duyệt đã được chỉnh sửa."
        : "Phê duyệt đã được đăng ký.";
      toast.success(message);
      emit("approval-submitted", response.data);

      // Chuyển đến trang chi tiết phê duyệt
      router.push(`/approval/${props.approvalId}`);
    }
  } catch (error) {
    console.error("Đăng ký/chỉnh sửa phê duyệt thất bại:", error);
    const message = props.isEditMode
      ? "Chỉnh sửa phê duyệt thất bại."
      : "Đăng ký phê duyệt thất bại.";
    toast.error(message + " Vui lòng thử lại.");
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
      return ["STT", "Mã tài liệu", "Ngày đặt hàng", "Tên cửa hàng", "Số tiền"];
    case "RETURN":
      return ["STT", "Mã tài liệu", "Ngày trả hàng", "Lý do trả hàng", "Số tiền"];
    case "PURCHASE_ORDER":
      return ["STT", "Mã tài liệu", "Ngày đặt hàng", "Tên nhà cung cấp", "Số tiền"];
    default:
      return ["STT", "Mã tài liệu", "Ngày tạo", "Người tạo", "Số tiền"];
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
      return "Tài liệu đặt hàng";
    default:
      return "Tài liệu phê duyệt";
  }
});

// Tiêu đề bảng tài liệu theo loại phê duyệt
const documentTableHeaders = computed(() => {
  switch (props.type) {
    case "ORDER":
      return ["STT", "Mã tài liệu", "Ngày tạo", "Tên cửa hàng", "Số tiền"];
    case "RETURN":
      return ["STT", "Mã tài liệu", "Tên cửa hàng", "Ngày tạo", "Lý do trả hàng", "Số tiền"];
    case "PURCHASE_ORDER":
      return ["STT", "Mã tài liệu", "Ngày tạo", "Tên nhà cung cấp", "Số tiền"];
    default:
      return ["STT", "Mã tài liệu", "Ngày tạo", "Người tạo", "Số tiền"];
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

// Lấy thông tin tài liệu theo ID tài liệu
const fetchDocuments = async (documentIds) => {
  try {
    const promises = documentIds.map(async (id) => {
      // Sử dụng các điểm cuối API khác nhau dựa trên loại phê duyệt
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
          createdAt: formatDate(doc.createdAt),
          amount: doc.totalAmount,
        };

        // Ánh xạ các trường theo loại phê duyệt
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
    console.error("Tải thông tin tài liệu thất bại:", error);
  }
};

// Computed để hiển thị chi tiết tài liệu trong bảng
const documentDetails = computed(() => documents.value);

// Computed để hiển thị chi tiết tuyến phê duyệt
const approvalLineDetails = computed(() => {
  return Array.isArray(props.initialData?.lines) ? props.initialData.lines : [];
});

// Xử lý đóng modal
const handleCloseModal = () => {
  emit("close");
  emit("refresh-list");
  router.push("/approval");
};

// Xử lý tái nộp
const handleResubmit = async () => {
  if (isSubmitting.value) return;

  // Tiêu đề, tuyến phê duyệt và tài liệu phê duyệt là bắt buộc
  if (!formData.value.title || !formData.value.title.trim()) {
    toast.error("Vui lòng nhập tiêu đề.");
    return;
  }
  if (
    !formData.value.approvalLines ||
    formData.value.approvalLines.length === 0
  ) {
    toast.error("Vui lòng chỉ định tuyến phê duyệt.");
    return;
  }
  if (
    !formData.value.approvalDocuments ||
    !formData.value.approvalDocuments.documentIds ||
    formData.value.approvalDocuments.documentIds.length === 0
  ) {
    toast.error("Vui lòng chọn tài liệu đơn hàng.");
    return;
  }

  try {
    isSubmitting.value = true;

    // Tải lên tệp và tạo mảng files (giống handleEdit)
    const uploadedFiles = [];
    for (const file of formData.value.files) {
      if (!file.url && file.file) {
        const uploadedUrlArr = await uploadFiles([file.file]);
        const uploadedUrl = Array.isArray(uploadedUrlArr)
          ? uploadedUrlArr[0]
          : uploadedUrlArr;
        uploadedFiles.push({
          name: file.name,
          url: uploadedUrl,
          size: file.size,
        });
      } else if (file.url) {
        uploadedFiles.push({
          name: file.name,
          url: file.url,
          size: file.size,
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
        categoryType: formData.value.approvalDocuments.categoryType,
        documentIds: formData.value.approvalDocuments.documentIds,
      },
    };

    const response = await api.put(
      `/api/hq/approvals/${props.approvalId}`,
      requestData
    );

    if (
      (response.status === 200 ||
        response.status === 201 ||
        response.status === 204) &&
      response.data &&
      response.data.success
    ) {
      toast.success("Tái nộp thành công.");
      emit("approval-submitted", response.data);
      router.push("/approval?tab=Tất cả");
    }
  } catch (error) {
    console.error("Tái nộp thất bại:", error);
    toast.error("Tái nộp thất bại. Vui lòng thử lại.");
  } finally {
    isSubmitting.value = false;
  }
};

// Hàm lấy kích thước tệp động
const fetchFileSize = async (file, index) => {
  // Bỏ qua yêu cầu HEAD để tránh vấn đề CORS của S3
  // Nếu file.size không có, hiển thị null hoặc '-'
  if (!file.url || file.size) return;
  formData.value.files[index].size = null; // hoặc giá trị hiển thị mong muốn
};

// Hàm fetchAndShowFileSize
const fetchAndShowFileSize = (file, index) => {
  if (!file._sizeLoading) {
    file._sizeLoading = true;
    fetchFileSize(file, index).then(() => {
      file._sizeLoading = false;
    });
  }
  return "...";
};

// Hàm xử lý xóa
const handleDelete = async () => {
  console.log("[ApprovalEdit] handleDelete được gọi");
  if (isSubmitting.value) return;
  if (!props.approvalId) {
    toast.error("Không có ID phê duyệt để xóa.");
    return;
  }
  try {
    isSubmitting.value = true;
    const response = await api.delete(
      `/api/hq/approvals/drafts/${props.approvalId}`
    );
    console.log("[ApprovalEdit] api.delete phản hồi:", response);

    if (
      (response.status === 200 ||
        response.status === 201 ||
        response.status === 204) &&
      response.data &&
      response.data.success
    ) {
      toast.success(response.data.message || "Phê duyệt lưu tạm đã được xóa.");
      console.log("[ApprovalEdit] emit refresh-list, approval-submitted");
      emit("refresh-list");
      emit("approval-submitted", response.data);
      showDeleteModal.value = false;
      // Chuyển đến tab 'Tất cả' sau khi xóa thành công
      console.log("[ApprovalEdit] Xóa thành công, chuyển đến tab Tất cả");
      router.push("/approval?tab=Tất cả").then(() => {
        console.log("[ApprovalEdit] router.push hoàn tất");
      });
    } else {
      console.log("[ApprovalEdit] Phản hồi xóa thất bại:", response);
      toast.error(
        response.data?.message || "Xóa thất bại. Vui lòng thử lại."
      );
      showDeleteModal.value = false;
    }
  } catch (error) {
    console.error("[ApprovalEdit] Xóa thất bại (catch):", error);
    toast.error("Xóa thất bại. Vui lòng thử lại.");
    showDeleteModal.value = false;
  } finally {
    isSubmitting.value = false;
  }
};

const confirmDelete = async () => {
  console.log("[ApprovalEdit] confirmDelete được gọi");
  await handleDelete();
};

defineExpose({
  initializeForm,
  updateFormData,
  getFormData: () => formData.value,
  addSelectedDocuments,
});
</script>

<style scoped>
/* 모달 스타일 추가 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(0, 0, 0, 0.5);
  z-index: 2000;
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-container {
  background: white;
  border-radius: 12px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.18);
  max-width: 1200px;
  width: 90vw;
  max-height: 90vh;
  overflow: hidden;
  position: relative;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  border-bottom: 1px solid #e5e7eb;
  background: #f9fafb;
}

.modal-title {
  font-size: 20px;
  font-weight: 600;
  color: #111827;
  margin: 0;
}

.close-button {
  background: none;
  border: none;
  color: #6b7280;
  cursor: pointer;
  padding: 8px;
  border-radius: 6px;
  transition: all 0.2s ease;
}

.close-button:hover {
  background: #f3f4f6;
  color: #374151;
}

.close-button svg {
  width: 20px;
  height: 20px;
}

.modal-body {
  padding: 0;
  max-height: calc(90vh - 80px);
  overflow-y: auto;
}

/* 기존 스타일 유지 */
.order-approval-form {
  display: flex;
  flex-direction: column;
  gap: 40px;
  padding: 24px;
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
  gap: 16px;
  margin-top: 32px;
}

.edit-button,
.register-button,
.delete-button {
  padding: 8px 16px;
  font-size: 13px;
  border-radius: 6px;
  font-weight: 600;
  border: none;
  cursor: pointer;
  transition: all 0.2s;
  width: auto;
  height: auto;
  background: none;
}

.edit-button:disabled {
  background: #e5e7eb;
  color: #9ca3af;
  cursor: not-allowed;
}

.register-button:disabled {
  background: #b3c6fa;
  color: #f3f4f6;
  cursor: not-allowed;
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

.delete-button:disabled {
  background: #fca5a5;
  color: #f3f4f6;
  cursor: not-allowed;
}

/* 삭제 확인 모달 */
.modal-content {
  background: white;
  border-radius: 12px;
  width: 90%;
  max-width: 400px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
}
.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #e9ecef;
}
.modal-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #212529;
}
.close-button {
  background: none;
  border: none;
  color: #6c757d;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  transition: all 0.2s ease;
}
.close-button:hover {
  background: #f8f9fa;
  color: #495057;
}
.close-button svg {
  width: 20px;
  height: 20px;
}
.modal-body {
  padding: 24px;
}
.modal-body p {
  margin: 0 0 16px 0;
  color: #495057;
  font-size: 16px;
}
.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 20px 24px;
  border-top: 1px solid #e9ecef;
}
.confirm-delete-button {
  padding: 8px 16px;
  border: none;
  background: #ef4444;
  color: white;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.2s ease;
}
.confirm-delete-button:hover:not(:disabled) {
  background: #c82333;
}
.cancel-button {
  padding: 8px 16px;
  border: 1px solid #dee2e6;
  background: white;
  color: #495057;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s ease;
}
.cancel-button:hover {
  background: #f8f9fa;
  border-color: #adb5bd;
}

.edit-button {
  border: 1px solid #4066fa;
  color: #4066fa;
}

.register-button {
  border: 1px solid #22c55e;
  color: #22c55e;
}

.delete-button {
  border: 1px solid #ef4444;
  color: #ef4444;
}
</style>
