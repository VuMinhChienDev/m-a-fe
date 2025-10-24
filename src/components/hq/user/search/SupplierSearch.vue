<template>
  <div class="supplier-user-search">
    <!-- Khu vực tìm kiếm -->
    <div class="search-section">
      <div class="search-form">
        <div class="search-input-group">
          <input
            v-model="searchName"
            type="text"
            placeholder="Tìm kiếm theo tên"
            class="search-input"
            @keyup.enter="handleSearch"
            @input="handleInputChange"
          />
          <button @click="handleSearch" class="search-button">
            <SearchIcon class="w-5 h-5" />
            Tìm kiếm
          </button>
        </div>
      </div>
    </div>

    <!-- Danh sách kết quả tìm kiếm -->
    <div v-if="showSearchResults && searchResults.length > 0 && !selectedUser" class="search-results-section">
      <h3 class="results-title">Kết quả tìm kiếm ({{ searchResults.length }} người)</h3>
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
              <UserIcon class="w-6 h-6" />
            </div>
          </div>
          <div class="user-info">
            <div class="user-name">{{ user.name }}</div>
            <div class="user-details">{{ user.supplierName }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Không có kết quả tìm kiếm -->
    <div v-if="showSearchResults && searchResults.length === 0 && hasSearched && !selectedUser" class="no-results-section">
      <p class="no-results">Không có kết quả tìm kiếm.</p>
    </div>

    <!-- Thông tin chi tiết của người dùng được chọn -->
    <div v-if="selectedUser" class="user-detail-section">
      <div class="detail-header">
        <h3>Thông tin chi tiết người dùng nhà cung cấp</h3>
        <div class="header-actions">
          <button 
            @click="handleResetPassword" 
            :disabled="isResetPasswordLoading"
            class="reset-password-button"
            :class="{ 'loading': isResetPasswordLoading }"
          >
            <LoaderIcon v-if="isResetPasswordLoading" class="w-4 h-4 animate-spin" />
            <span v-else>Đặt lại mật khẩu</span>
            <span v-if="isResetPasswordLoading">Đang xử lý...</span>
          </button>
          <button @click="clearSelection" class="clear-button">
            <XIcon class="w-4 h-4" />
          </button>
        </div>
      </div>
      
      <div class="detail-content">
        <div class="detail-row">
          <div class="detail-avatar">
            <img
              v-if="selectedUser.profileUrl"
              :src="selectedUser.profileUrl"
              :alt="user.name"
              class="detail-avatar-image"
            />
            <div v-else class="detail-avatar-placeholder">
              <UserIcon class="w-12 h-12" />
            </div>
          </div>
          <div class="detail-basic-info">
            <h4>{{ selectedUser.name }}</h4>
            <p>{{ selectedUser.supplierName }}</p>
          </div>
        </div>

        <!-- Thông tin cá nhân -->
        <div class="info-section">
          <h5 class="section-title">Thông tin cá nhân</h5>
          <div class="detail-grid">
            <div class="detail-item">
              <label>Mã người dùng</label>
              <span>{{ selectedUser.code }}</span>
            </div>
            <div class="detail-item">
              <label>Tên</label>
              <span>{{ selectedUser.name }}</span>
            </div>
            <div class="detail-item">
              <label>Số điện thoại</label>
              <span>{{ selectedUser.phone }}</span>
            </div>
            <div class="detail-item">
              <label>Email</label>
              <span>{{ selectedUser.email }}</span>
            </div>
            <div class="detail-item">
              <label>Loại</label>
              <span>{{ selectedUser.type }}</span>
            </div>
          </div>
        </div>

        <!-- Thông tin nhà cung cấp -->
        <div class="info-section">
          <h5 class="section-title">Thông tin nhà cung cấp</h5>
          <div class="detail-grid">
            <div class="detail-item">
              <label>Mã nhà cung cấp</label>
              <span>{{ selectedUser.supplierCode }}</span>
            </div>
            <div class="detail-item">
              <label>Tên nhà cung cấp</label>
              <span>{{ selectedUser.supplierName }}</span>
            </div>
            <div class="detail-item">
              <label>Tên người đại diện</label>
              <span>{{ selectedUser.supplierCeoName }}</span>
            </div>
            <div class="detail-item">
              <label>Mã số doanh nghiệp</label>
              <span>{{ selectedUser.supplierBusinessNumber }}</span>
            </div>
            <div class="detail-item">
              <label>Số điện thoại công ty</label>
              <span>{{ selectedUser.supplierCompanyPhone }}</span>
            </div>
            <div class="detail-item full-width">
              <label>Địa chỉ</label>
              <span>
                {{ selectedUser.supplierAddress }}
                ({{ selectedUser.supplierZipcode }})
              </span>
            </div>
            <div class="detail-item">
              <label>Ngày ký hợp đồng</label>
              <span>{{ formatDate(selectedUser.supplierSignedAt) }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { SearchIcon, UserIcon, XIcon, KeyIcon, LoaderIcon } from 'lucide-vue-next'
import api from '@/lib/api'
import { resetPassword } from '@/utils/user/userUtils.js'
import { useToast } from "@/composables/useToast";

const toast = useToast()
const searchName = ref('')
const searchResults = ref([])
const selectedUser = ref(null)
const showSearchResults = ref(false)
const hasSearched = ref(false)
const isLoading = ref(false)
const isResetPasswordLoading = ref(false)

// Hàm định dạng ngày
const formatDate = (dateString) => {
  if (!dateString) return '-'
  const date = new Date(dateString)
  return date.toLocaleDateString('vi-VN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  })
}

// Gọi API tìm kiếm
const searchUsers = async () => {
  if (!searchName.value.trim()) {
    searchResults.value = [];
    showSearchResults.value = false;
    return;
  }

  // Ẩn thông tin chi tiết khi tìm kiếm
  selectedUser.value = null;
  isLoading.value = true;
  hasSearched.value = true;

  try {
    const params = {
      name: searchName.value,
    };

    const response = await api.get("/api/hq/user/supplier", { params });

    searchResults.value = response.data || [];
    showSearchResults.value = true;
  } catch (error) {
    console.error("Lỗi xảy ra trong khi tìm kiếm:", error);
    searchResults.value = [];
    showSearchResults.value = true;
  } finally {
    isLoading.value = false;
  }
};

// Xử lý khi nhấn nút tìm kiếm hoặc phím Enter
const handleSearch = () => {
  searchUsers()
}

// Xử lý khi thay đổi input
const handleInputChange = () => {
  if (!searchName.value.trim()) {
    showSearchResults.value = false
    searchResults.value = []
    hasSearched.value = false
    selectedUser.value = null
  }
}

// Chọn người dùng
const selectUser = (user) => {
  selectedUser.value = user
  showSearchResults.value = false
}

// Hủy chọn
const clearSelection = () => {
  selectedUser.value = null
  searchName.value = ''
  searchResults.value = []
  showSearchResults.value = false
  hasSearched.value = false
}

// Đặt lại mật khẩu
const handleResetPassword = async () => {
  if (!selectedUser.value || isResetPasswordLoading.value) return
  
  if (confirm(`Bạn có muốn đặt lại mật khẩu cho ${selectedUser.value.name} không?`)) {
    isResetPasswordLoading.value = true
    try {
      await resetPassword(selectedUser.value.code)
      toast.success('Mật khẩu đã được đặt lại thành công.')
    } catch (error) {
      toast.error('Đặt lại mật khẩu thất bại.')
    } finally {
      isResetPasswordLoading.value = false
    }
  }
}
</script>

<style scoped>
.supplier-user-search {
  background: white;
  border-radius: 0;
  overflow: hidden;
  margin: 0 24px;
}

.search-section {
  position: relative;
  padding: 24px;
  border-bottom: 1px solid #e9ecef;
}

.search-form {
  margin-bottom: 16px;
}

.search-input-group {
  display: flex;
  gap: 12px;
  align-items: center;
}

.search-input {
  flex: 1;
  padding: 12px 16px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s;
}

.search-input:focus {
  border-color: #4066fa;
}

.search-button {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 20px;
  background: #4066fa;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;
}

.search-button:hover {
  background: #3557e8;
}

.search-results-section {
  padding: 0 24px 24px 24px;
}

.results-title {
  margin: 0 0 16px 0;
  font-size: 16px;
  font-weight: 600;
  color: #212529;
}

.search-results-list {
  background: white;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  overflow: hidden;
}

.result-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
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

.no-results-section {
  padding: 0 24px 24px 24px;
}

.no-results {
  padding: 40px 20px;
  text-align: center;
  color: #6c757d;
  font-size: 14px;
  background: white;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  margin: 0;
}

.user-avatar {
  width: 40px;
  height: 40px;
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
  margin-bottom: 4px;
}

.user-details {
  font-size: 13px;
  color: #6c757d;
}

.user-detail-section {
  padding: 24px;
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.detail-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #212529;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.reset-password-button {
  display: flex;
  align-items: center;
  gap: 6px;
  background: #dc3545;
  color: white;
  border: none;
  padding: 8px 12px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;
}

.reset-password-button:hover {
  background: #c82333;
}

.reset-password-button:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.reset-password-button.loading {
  background: #6c757d;
}

.reset-password-button.loading:hover {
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

.clear-button {
  background: none;
  border: none;
  color: #6c757d;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  transition: background-color 0.2s;
}

.clear-button:hover {
  background: #f8f9fa;
}

.detail-row {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 24px;
  padding-bottom: 20px;
  border-bottom: 1px solid #e9ecef;
}

.detail-avatar {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  overflow: hidden;
  flex-shrink: 0;
}

.detail-avatar-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.detail-avatar-placeholder {
  width: 100%;
  height: 100%;
  background: #e9ecef;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #6c757d;
}

.detail-basic-info h4 {
  margin: 0 0 8px 0;
  font-size: 20px;
  font-weight: 600;
  color: #212529;
}

.detail-basic-info p {
  margin: 0;
  color: #6c757d;
  font-size: 14px;
}

.info-section {
  margin-bottom: 32px;
}

.info-section:last-child {
  margin-bottom: 0;
}

.section-title {
  margin: 0 0 16px 0;
  font-size: 16px;
  font-weight: 600;
  color: #212529;
  padding-bottom: 8px;
  border-bottom: 2px solid #4066fa;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 16px;
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.detail-item.full-width {
  grid-column: 1 / -1;
}

.detail-item label {
  font-size: 12px;
  font-weight: 500;
  color: #6c757d;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.detail-item span {
  font-size: 14px;
  color: #212529;
  font-weight: 500;
}
</style>
