```vue
<template>
  <div class="modal-overlay" @click="handleOverlayClick">
    <div class="modal-container" @click.stop>
      <div class="modal-header">
        <h2>Đăng ký mẫu</h2>
        <button @click="$emit('close')" class="close-button">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
          </svg>
        </button>
      </div>

      <div class="modal-body">
        <!-- Thông tin cơ bản của mẫu -->
        <div class="form-section">
          <h3>Thông tin cơ bản</h3>
          <div class="form-group">
            <label for="templateName">Tên mẫu *</label>
            <input
              id="templateName"
              v-model="templateForm.name"
              type="text"
              placeholder="Nhập tên mẫu"
              class="form-input"
              required
            />
          </div>
          <div class="form-group">
            <label for="templateDescription">Mô tả</label>
            <textarea
              id="templateDescription"
              v-model="templateForm.description"
              placeholder="Nhập mô tả mẫu"
              class="form-textarea"
              rows="3"
            ></textarea>
          </div>
        </div>

        <!-- Tìm kiếm người dùng -->
        <div class="form-section">
          <h3>Tìm kiếm người dùng</h3>
          <div class="search-container">
            <div class="search-input-group">
              <input
                v-model="searchName"
                type="text"
                placeholder="Tìm kiếm theo tên"
                class="search-input"
                @keyup.enter="handleSearch"
                @input="handleInputChange"
              />
              <select v-model="selectedDepartment" class="department-select">
                <option value="">Tất cả phòng ban</option>
                <option
                  v-for="id in topLevelDepartmentIds"
                  :key="id"
                  :value="id"
                >
                  {{ getTopDepartmentNameById(id) }}
                </option>
              </select>
              <button @click="handleSearch" class="search-button">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <circle cx="11" cy="11" r="8"></circle>
                  <path d="m21 21-4.35-4.35"></path>
                </svg>
                Tìm kiếm
              </button>
            </div>
          </div>

          <!-- Kết quả tìm kiếm -->
          <div v-if="showSearchResults && searchResults.length > 0" class="search-results">
            <h4>Kết quả tìm kiếm ({{ searchResults.length }} người)</h4>
            <div class="search-results-list">
              <div
                v-for="user in searchResults"
                :key="user.id"
                class="result-item"
                @click="selectUser(user)"
              >
                <div class="user-avatar">
                  <img
                    v-if="user.profileUrl"
                    :src="user.profileUrl"
                    :alt="user.name"
                    class="avatar-image"
                  />
                  <div v-else class="avatar-placeholder">
                    <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                    </svg>
                  </div>
                </div>
                <div class="user-info">
                  <div class="user-name">{{ user.name }}</div>
                  <div class="user-details">{{ user.positionName }} · {{ user.departmentName }}</div>
                </div>
              </div>
            </div>
          </div>

          <!-- Không có kết quả tìm kiếm -->
          <div v-if="showSearchResults && searchResults.length === 0 && hasSearched" class="no-results">
            <p>Không có kết quả tìm kiếm.</p>
          </div>
        </div>

        <!-- Danh sách người dùng đã chọn -->
        <div class="form-section">
          <h3>Cấu hình dòng phê duyệt <span class="drag-hint">(Kéo để thay đổi thứ tự)</span></h3>
          <div v-if="templateForm.lines.length === 0" class="empty-lines">
            <p>Tìm kiếm người dùng để cấu hình dòng phê duyệt.</p>
          </div>
          <div v-else class="approval-lines">
            <div
              v-for="(line, index) in templateForm.lines"
              :key="`${line.userId}-${index}`"
              class="approval-line-item"
              :class="{ 'dragging': draggedIndex === index, 'drag-over': dragOverIndex === index }"
              draggable="true"
              @dragstart="handleDragStart(index, $event)"
              @dragend="handleDragEnd"
              @dragover="handleDragOver(index, $event)"
              @dragleave="handleDragLeave"
              @drop="handleDrop(index, $event)"
            >
              <div class="drag-handle">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 8h16M4 16h16"></path>
                </svg>
              </div>
              <div class="line-order">{{ index + 1 }}</div>
              <div class="line-user">
                <div class="user-avatar">
                  <img
                    v-if="line.user.profileUrl"
                    :src="line.user.profileUrl"
                    :alt="line.user.name"
                    class="avatar-image"
                  />
                  <div v-else class="avatar-placeholder">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                    </svg>
                  </div>
                </div>
                <div class="user-info">
                  <div class="user-name">{{ line.user.name }}</div>
                  <div class="user-details">{{ line.user.positionName }} · {{ line.user.departmentName }}</div>
                </div>
              </div>
              <div class="line-type">
                <select v-model="line.type" class="type-select">
                  <option value="APPROVER">Người phê duyệt</option>
                  <option value="COOPERATOR">Người hợp tác</option>
                  <option value="REFERENCE">Người tham khảo</option>
                  <option value="RECIPIENT">Người tiếp nhận</option>
                </select>
              </div>
              <button @click="removeLine(index)" class="remove-button">
                X
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="modal-footer">
        <button @click="$emit('close')" class="cancel-button">Hủy</button>
        <button 
          @click="handleSubmit" 
          :disabled="isSubmitting || !isFormValid"
          class="submit-button"
          :class="{ 'loading': isSubmitting }"
        >
          <svg v-if="isSubmitting" class="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" class="opacity-25"></circle>
            <path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" class="opacity-75"></path>
          </svg>
          <span v-if="isSubmitting">Đang đăng ký...</span>
          <span v-else>Đăng ký</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { getTopDepartmentNameById, topLevelDepartmentIds } from '@/enums/hqEnums'
import api from '@/lib/api'
import { useToast } from "@/composables/useToast";

const toast = useToast()

const emit = defineEmits(['close', 'success'])

// Dữ liệu biểu mẫu mẫu
const templateForm = ref({
  name: '',
  description: '',
  seq: 1,
  lines: []
})

// Tìm kiếm người dùng
const searchName = ref('')
const selectedDepartment = ref('')
const searchResults = ref([])
const showSearchResults = ref(false)
const hasSearched = ref(false)
const isSearching = ref(false)
const isSubmitting = ref(false)

// Kéo và thả
const draggedIndex = ref(null)
const dragOverIndex = ref(null)

// Kiểm tra tính hợp lệ của biểu mẫu
const isFormValid = computed(() => {
  return templateForm.value.name.trim() && templateForm.value.lines.length > 0
})

// Tìm kiếm người dùng
const searchUsers = async () => {
  if (!searchName.value.trim()) {
    searchResults.value = []
    showSearchResults.value = false
    return
  }

  isSearching.value = true
  hasSearched.value = true

  try {
    const params = {
      name: searchName.value,
    }
    if (selectedDepartment.value) {
      params.departmentId = selectedDepartment.value
    }

    const response = await api.get("/api/hq/user/hq", { params })
    searchResults.value = response.data || []
    showSearchResults.value = true
  } catch (error) {
    console.error("Lỗi trong quá trình tìm kiếm:", error)
    searchResults.value = []
    showSearchResults.value = true
  } finally {
    isSearching.value = false
  }
}

// Xử lý tìm kiếm
const handleSearch = () => {
  searchUsers()
}

const handleInputChange = () => {
  if (!searchName.value.trim()) {
    showSearchResults.value = false
    searchResults.value = []
    hasSearched.value = false
  }
}

// Chọn người dùng
const selectUser = (user) => {
  // Kiểm tra xem người dùng đã được thêm chưa
  const isAlreadyAdded = templateForm.value.lines.some(line => line.userId === user.id)
  if (isAlreadyAdded) {
    toast.warning('Người dùng này đã được thêm.')
    return
  }

  // Thêm dòng mới
  const newLine = {
    userId: user.id,
    type: 'APPROVER',
    seq: templateForm.value.lines.length + 1,
    user: user
  }
  
  templateForm.value.lines.push(newLine)
  updateSequences()
  
  // Ẩn kết quả tìm kiếm
  showSearchResults.value = false
  searchName.value = ''
  searchResults.value = []
}

// Xóa dòng
const removeLine = (index) => {
  templateForm.value.lines.splice(index, 1)
  updateSequences()
}

// Cập nhật thứ tự
const updateSequences = () => {
  templateForm.value.lines.forEach((line, idx) => {
    line.seq = idx + 1
  })
}

// Xử lý kéo và thả
const handleDragStart = (index, event) => {
  draggedIndex.value = index
  event.dataTransfer.effectAllowed = 'move'
  event.dataTransfer.setData('text/html', event.target)
}

const handleDragEnd = () => {
  draggedIndex.value = null
  dragOverIndex.value = null
}

const handleDragOver = (index, event) => {
  event.preventDefault()
  event.dataTransfer.dropEffect = 'move'
  dragOverIndex.value = index
}

const handleDragLeave = () => {
  dragOverIndex.value = null
}

const handleDrop = (dropIndex, event) => {
  event.preventDefault()

  if (draggedIndex.value === null || draggedIndex.value === dropIndex) return

  const dragIndex = draggedIndex.value
  const lines = [...templateForm.value.lines]

  // Xóa phần tử được kéo
  const [draggedItem] = lines.splice(dragIndex, 1)

  // Điều chỉnh khi di chuyển xuống dưới
  let insertIndex = dropIndex
  if (dragIndex < dropIndex) {
    insertIndex = dropIndex >= lines.length ? lines.length : dropIndex
  }

  // Chèn vào vị trí mới
  lines.splice(insertIndex, 0, draggedItem)

  // Cập nhật phản ứng
  templateForm.value.lines.splice(0, lines.length, ...lines)

  // Sắp xếp lại thứ tự
  updateSequences()

  // Đặt lại trạng thái kéo
  draggedIndex.value = null
  dragOverIndex.value = null
}

// Tái tìm kiếm khi thay đổi phòng ban
watch(selectedDepartment, () => {
  if (searchName.value.trim() && hasSearched.value) {
    searchUsers()
  }
})

// Gửi biểu mẫu
const handleSubmit = async () => {
  if (!isFormValid.value || isSubmitting.value) return

  isSubmitting.value = true

  try {
    const submitData = {
      name: templateForm.value.name,
      description: templateForm.value.description,
      lines: templateForm.value.lines.map(line => ({
        userId: line.userId,
        type: line.type,
        seq: line.seq
      }))
    }

    await api.post('/api/hq/approvals/templates', submitData)
    
    toast.success('Mẫu đã được đăng ký thành công.')
    emit('success')
  } catch (error) {
    console.error('Đăng ký mẫu thất bại:', error)
    toast.error('Đăng ký mẫu thất bại.')
  } finally {
    isSubmitting.value = false
  }
}

// Xử lý nhấp vào lớp phủ modal
const handleOverlayClick = () => {
  emit('close')
}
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
  max-height: 90vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #e9ecef;
}

.modal-header h2 {
  margin: 0;
  font-size: 20px;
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
  transition: background-color 0.2s;
}

.close-button:hover {
  background: #f8f9fa;
}

.modal-body {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
}

.form-section {
  margin-bottom: 32px;
}

.form-section h3 {
  margin: 0 0 16px 0;
  font-size: 16px;
  font-weight: 600;
  color: #212529;
}

.drag-hint {
  font-size: 12px;
  font-weight: 400;
  color: #6c757d;
  margin-left: 8px;
}

.form-group {
  margin-bottom: 16px;
}

.form-group label {
  display: block;
  margin-bottom: 6px;
  font-size: 14px;
  font-weight: 500;
  color: #495057;
}

.form-input,
.form-textarea {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #dee2e6;
  border-radius: 6px;
  font-size: 14px;
  transition: border-color 0.2s;
}

.form-input:focus,
.form-textarea:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.search-container {
  margin-bottom: 16px;
}

.search-input-group {
  display: flex;
  gap: 12px;
  align-items: center;
  flex-wrap: nowrap;
}

.search-input {
  flex: 1;
  padding: 10px 12px;
  border: 1px solid #dee2e6;
  border-radius: 6px;
  font-size: 14px;
  min-width: 0;
}

.department-select {
  padding: 10px 12px;
  border: 1px solid #dee2e6;
  border-radius: 6px;
  font-size: 14px;
  background: white;
  min-width: 120px;
  flex-shrink: 0;
}

.search-button {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 16px;
  background: #667eea;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: background-color 0.2s;
  white-space: nowrap;
  flex-shrink: 0;
}

.search-button:hover {
  background: #5a67d8;
}

.search-results {
  margin-top: 16px;
}

.search-results h4 {
  margin: 0 0 12px 0;
  font-size: 14px;
  font-weight: 500;
  color: #495057;
}

.search-results-list {
  border: 1px solid #e9ecef;
  border-radius: 6px;
  max-height: 200px;
  overflow-y: auto;
}

.result-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  cursor: pointer;
  transition: background-color 0.2s;
  border-bottom: 1px solid #f1f3f4;
}

.result-item:last-child {
  border-bottom: none;
}

.result-item:hover {
  background: #f8f9fa;
}

.no-results {
  padding: 20px;
  text-align: center;
  color: #6c757d;
  font-size: 14px;
  border: 1px solid #e9ecef;
  border-radius: 6px;
}

.no-results p {
  margin: 0;
}

.user-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  overflow: hidden;
  flex-shrink: 0;
}

.avatar-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-placeholder {
  width: 100%;
  height: 100%;
  background: #e9ecef;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #6c757d;
}

.user-info {
  flex: 1;
}

.user-name {
  font-weight: 500;
  color: #212529;
  margin-bottom: 2px;
  font-size: 14px;
}

.user-details {
  font-size: 12px;
  color: #6c757d;
}

.empty-lines {
  padding: 40px 20px;
  text-align: center;
  color: #6c757d;
  font-size: 14px;
  border: 2px dashed #dee2e6;
  border-radius: 8px;
}

.empty-lines p {
  margin: 0;
}

.approval-lines {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.approval-line-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  background: #f8f9fa;
  cursor: move;
  transition: all 0.2s ease;
}

.approval-line-item:hover {
  border-color: #667eea;
  box-shadow: 0 2px 4px rgba(102, 126, 234, 0.1);
}

.approval-line-item.dragging {
  opacity: 0.5;
  transform: rotate(2deg);
}

.approval-line-item.drag-over {
  border-color: #667eea;
  background: #e8f0fe;
  transform: scale(1.02);
}

.drag-handle {
  color: #6c757d;
  cursor: grab;
  padding: 4px;
  border-radius: 4px;
  transition: background-color 0.2s;
  flex-shrink: 0;
}

.drag-handle:hover {
  background: #e9ecef;
  color: #495057;
}

.drag-handle:active {
  cursor: grabbing;
}

.line-order {
  width: 24px;
  height: 24px;
  background: #667eea;
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 600;
  flex-shrink: 0;
}

.line-user {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 8px;
}

.line-type {
  flex-shrink: 0;
}

.type-select {
  padding: 6px 8px;
  border: 1px solid #dee2e6;
  border-radius: 4px;
  font-size: 12px;
  background: white;
}

.remove-button {
  background: none;
  border: none;
  color: #dc3545;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  transition: background-color 0.2s;
  flex-shrink: 0;
}

.remove-button:hover {
  background: rgba(220, 53, 69, 0.1);
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 20px 24px;
  border-top: 1px solid #e9ecef;
}

.cancel-button {
  padding: 8px 16px;
  background: #6c757d;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 13px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.cancel-button:hover {
  background: #5a6268;
}

.submit-button {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  background: #667eea;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 13px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.submit-button:hover:not(:disabled) {
  background: #5a67d8;
}

.submit-button:disabled {
  background: #adb5bd;
  cursor: not-allowed;
}

.submit-button.loading {
  background: #6c757d;
}

.animate-spin {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

/* 스크롤바 스타일링 */
.modal-body::-webkit-scrollbar,
.search-results-list::-webkit-scrollbar {
  width: 6px;
}

.modal-body::-webkit-scrollbar-track,
.search-results-list::-webkit-scrollbar-track {
  background: transparent;
}

.modal-body::-webkit-scrollbar-thumb,
.search-results-list::-webkit-scrollbar-thumb {
  background: #dee2e6;
  border-radius: 3px;
}

.modal-body::-webkit-scrollbar-thumb:hover,
.search-results-list::-webkit-scrollbar-thumb:hover {
  background: #adb5bd;
}
</style>