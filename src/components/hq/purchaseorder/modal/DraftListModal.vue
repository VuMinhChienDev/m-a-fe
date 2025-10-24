
<template>
  <div v-if="isVisible" class="modal-overlay" @click="closeModal">
    <div class="modal-container" @click.stop>
      <!-- Modal Header -->
      <div class="modal-header">
        <div class="header-content">
          <div class="header-icon">
            <FileTextIcon class="icon" />
          </div>
          <div class="header-text">
            <h2 class="modal-title">Tải bản nháp</h2>
            <p class="modal-description">Bạn có thể chọn và tải đơn hàng nháp đã lưu.</p>
          </div>
        </div>
        <button class="close-button" @click="closeModal">
          <XIcon class="close-icon" />
        </button>
      </div>

      <!-- Search and Filter Section -->
      <div class="search-section">
        <div class="total-count">Tổng cộng {{ filteredDraftList.length }} bản nháp</div>
        <div class="search-wrapper">
          <SearchIcon class="search-icon" />
          <input 
            type="text" 
            class="search-input" 
            placeholder="Tìm kiếm đơn hàng"
            v-model="searchQuery"
          />
        </div>
      </div>

      <!-- Action Buttons Section -->
      <div class="action-section">
        <div class="select-all-wrapper">
          <input 
            type="checkbox" 
            id="selectAll"
            :checked="isAllSelected"
            @change="toggleSelectAll"
          />
          <label for="selectAll" class="select-all-label">
            Chọn tất cả ({{ selectedCount }}/{{ filteredDraftList.length }})
          </label>
        </div>
        <div class="action-buttons">
          <button 
            class="btn-delete" 
            @click="deleteSelected"
            :disabled="selectedCount === 0"
          >
            Xóa đã chọn
          </button>
          <button 
            class="btn-load" 
            @click="loadSelected"
            :disabled="selectedCount !== 1"
          >
            Tải bản nháp
          </button>
        </div>
      </div>

      <!-- Table Section -->
      <div class="table-container">
        <table class="draft-table">
          <thead>
            <tr>
              <th style="width: 40px">Chọn</th>
              <th style="width: 150px">Mã đơn hàng</th>
              <th>Tiêu đề</th>
              <th style="width: 100px">Số tiền</th>
              <th style="width: 120px">Trạng thái</th>
              <th style="width: 120px">Ngày yêu cầu</th>
              <th style="width: 120px">Ngày giao hàng</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="filteredDraftList.length === 0">
              <td colspan="7" class="no-data">Không có đơn hàng nháp nào được lưu.</td>
            </tr>
            <tr 
              v-for="draft in filteredDraftList" 
              :key="draft.id"
              class="table-row"
              @click="toggleSelection(draft)"
            >
              <td>
                <input 
                  type="checkbox" 
                  :checked="draft.selected"
                  @click.stop
                  @change="toggleSelection(draft)"
                />
              </td>
              <td>{{ draft.code }}</td>
              <td class="draft-name-cell">
                <div class="draft-name">{{ draft.title }}</div>
              </td>
              <td class="text-center">{{ formatCurrency(draft.totalAmount) }}</td>
              <td class="text-center">{{ draft.status }}</td>
              <td class="text-center">{{ formatDate(draft.createdAt) }}</td>
              <td class="text-center">{{ formatDate(draft.requestedDeliveryDate) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue';
import { 
  FileText as FileTextIcon, 
  X as XIcon, 
  Search as SearchIcon
} from 'lucide-vue-next';
import api from '@/lib/api';
import { useToast } from "@/composables/useToast";

const toast = useToast();

const props = defineProps({
  isVisible: {
    type: Boolean,
    default: false
  },
  supplierId: {
    type: [String, Number],
    required: true
  }
});

const emit = defineEmits(['close', 'load-draft']);

const searchQuery = ref('');
const draftList = ref([]);

async function fetchDrafts() {
  try {
    const response = await api.get('/api/hq/purchaseorder/draft');
    draftList.value = response.data.content.map(d => ({ ...d, selected: false }));
  } catch (error) {
    console.error("Lỗi khi tải danh sách bản nháp.", error);
    toast.error("Lỗi khi tải danh sách bản nháp.");
  }
}

const filteredDraftList = computed(() => {
  let filtered = draftList.value.filter(draft => String(draft.supplierId) === String(props.supplierId));
  if (!searchQuery.value) return filtered;
  return filtered.filter(draft => 
    draft.title.toLowerCase().includes(searchQuery.value.toLowerCase())
  );
});

const selectedDrafts = computed(() => filteredDraftList.value.filter(draft => draft.selected));
const selectedCount = computed(() => selectedDrafts.value.length);
const isAllSelected = computed(() => 
  filteredDraftList.value.length > 0 && 
  selectedCount.value === filteredDraftList.value.length
);

function toggleSelectAll(event) {
  const checked = event.target.checked;
  filteredDraftList.value.forEach(draft => {
    draft.selected = checked;
  });
}

function toggleSelection(draft) {
    draft.selected = !draft.selected;
}

function formatDate(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('vi-VN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });
}

function formatCurrency(value) {
  if (value === null || value === undefined) return '0';
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',') + ' VNĐ';
}

function closeModal() {
  emit('close');
}

async function loadSelected() {
  if (selectedCount.value === 1) {
    const draft = selectedDrafts.value[0];
    try {
      const response = await api.get(`/api/hq/purchaseorder/draft/${draft.id}`);
      emit('load-draft', response.data);
    } catch (error) {
      toast.error('Lỗi khi tải chi tiết bản nháp.');
      return;
    }
    closeModal();
  }
}

async function deleteSelected() {
  const idsToDelete = selectedDrafts.value.map(d => d.id);
  if (idsToDelete.length === 0) {
    toast.warning('Vui lòng chọn bản nháp để xóa.');
    return;
  }

  if (confirm(`Bạn có muốn xóa ${idsToDelete.length} bản nháp đã chọn không?`)) {
    try {
      for (const id of idsToDelete) {
        await api.delete(`/api/hq/purchaseorder/draft/${id}`);
      }
      toast.success('Các bản nháp đã chọn đã được xóa.');
      await fetchDrafts();
    } catch (error) {
      console.error('Lỗi khi xóa bản nháp.', error);
      toast.error('Xóa bản nháp thất bại.');
    }
  }
}

watch(() => props.isVisible, (newValue) => {
  if (newValue) {
    fetchDrafts();
    searchQuery.value = '';
  }
});

onMounted(() => {
    if(props.isVisible) {
        fetchDrafts();
    }
});
</script>


<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-container {
  background: white;
  border-radius: 12px;
  width: 90%;
  max-width: 800px;
  max-height: 80vh;
  overflow: hidden;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
}

/* 헤더 */
.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 24px 32px;
  border-bottom: 1px solid #e5e7eb;
}

.header-content {
  display: flex;
  gap: 16px;
}

.header-icon {
  width: 48px;
  height: 48px;
  background: #dbeafe;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.icon {
  width: 24px;
  height: 24px;
  color: #3b82f6;
}

.header-text {
  flex: 1;
}

.modal-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: #111827;
  margin: 0 0 8px 0;
}

.modal-description {
  font-size: 0.875rem;
  color: #6b7280;
  margin: 0;
}

.close-button {
  background: none;
  border: none;
  padding: 8px;
  cursor: pointer;
  border-radius: 50%;
  transition: background-color 0.2s;
  margin-left: 16px;
}

.close-button:hover {
  background: #f3f4f6;
}

.close-icon {
  width: 20px;
  height: 20px;
  color: #6b7280;
}

/* 검색 섹션 */
.search-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 32px;
  background: #f9fafb;
  border-bottom: 1px solid #e5e7eb;
}

.total-count {
  font-size: 0.875rem;
  color: #374151;
  font-weight: 500;
}

.search-wrapper {
  position: relative;
  width: 280px;
}

.search-icon {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  width: 16px;
  height: 16px;
  color: #9ca3af;
}

.search-input {
  width: 100%;
  padding: 8px 12px 8px 36px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 0.875rem;
  background: white;
}

.search-input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.1);
}

/* 액션 섹션 */
.action-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 32px;
  border-bottom: 1px solid #e5e7eb;
}

.select-all-wrapper {
  display: flex;
  align-items: center;
  gap: 8px;
}

.select-all-label {
  font-size: 0.875rem;
  color: #374151;
  cursor: pointer;
}

.action-buttons {
  display: flex;
  gap: 8px;
}

.btn-delete, .btn-load {
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  border: none;
}

.btn-delete {
  background: #fef2f2;
  color: #dc2626;
  border: 1px solid #fecaca;
}

.btn-delete:hover:not(:disabled) {
  background: #fee2e2;
}

.btn-load {
  background: #3b82f6;
  color: white;
}

.btn-load:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* 테이블 */
.table-container {
  overflow-y: auto;
}

.draft-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.875rem;
}

.draft-table th,
.draft-table td {
  padding: 12px 16px;
  text-align: left;
  border-bottom: 1px solid #f3f4f6;
  white-space: nowrap;
}

.draft-table th {
  background: #f9fafb;
  color: #374151;
  font-weight: 600;
  position: sticky;
  top: 0;
  z-index: 10;
}

.table-row {
    cursor: pointer;
}

.table-row:hover {
  background: #f9fafb;
}

.draft-name-cell {
  text-align: left !important;
}

.draft-name {
  font-weight: 500;
  color: #111827;
  margin-bottom: 4px;
}

.draft-description {
  font-size: 0.8rem;
  color: #6b7280;
}

.text-center {
  text-align: center !important;
}

.datetime-cell {
  text-align: left !important;
}

.date, .time {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 0.8rem;
}

.date-icon, .time-icon {
  width: 12px;
  height: 12px;
  color: #9ca3af;
}

.date {
  color: #374151;
  margin-bottom: 4px;
}

.time {
  color: #6b7280;
}

.no-data {
  text-align: center;
  padding: 40px;
  color: #9ca3af;
}

/* 체크박스 스타일 */
input[type="checkbox"] {
  width: 16px;
  height: 16px;
  cursor: pointer;
  border-radius: 4px;
  border: 1px solid #d1d5db;
}
</style> 