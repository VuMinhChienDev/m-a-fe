<script setup>
import { ref, onMounted } from "vue";
import api from "@/lib/api";

const franchise = ref(null);

async function fetchFranchise() {
  try {
    const { data } = await api.get("/api/franchise");
    if (data && data.length > 0) {
      const franchiseData = data[0];
      if (franchiseData.address) {
        const addressParts = franchiseData.address.split(' ');
        if (addressParts.length > 1) {
          franchiseData.district = addressParts[1];
        }
      }
      franchise.value = franchiseData;
    }
  } catch (error) {
    console.error("Không thể tải thông tin chi nhánh", error);
    franchise.value = null;
  }
}
onMounted(fetchFranchise);
</script>

<template>
  <div class="sidebar">
    <div class="sidebar-header">
      <div class="header-item">
        <img
          src="@/assets/menu-franchise.png"
          alt="Quản lý cửa hàng"
          class="sidebar__icon"
        />Quản lý cửa hàng
      </div>
    </div>

    <div class="sidebar-content" v-if="franchise">
      <div class="company-item">
        <div class="company-header">
          <img
            src="@/assets/franchise.png"
            class="franchise-icon"
            alt="franchise icon"
            />
          <span class="company-name">{{ franchise.name }}</span>
          <span class="company-district">{{ franchise.district }}</span>
        </div>
        <div class="company-details">
          <div class="detail-row">
            <img
              src="@/assets/phone.png"
              class="sidebar__info-icon"
              alt="phone icon"
            />
            <span>{{ franchise.phone }}</span>
          </div>
          <div class="detail-row">
            <img
              src="@/assets/user.png"
              class="sidebar__info-icon"
              alt="user icon"
            />
            <span>{{ franchise.ownerName }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.sidebar {
  width: 230px;      /* Thêm chiều rộng tối thiểu */
  flex-shrink: 0;        /* Không bị co lại */
  background: #ffffff;
  border-right: 1px solid #e9ecef;
  display: flex;
  flex-direction: column;
  height: 100%;         /* Cố định theo chiều cao màn hình */
  overflow-x: hidden;    /* Ngăn cuộn ngang */
  position: relative;    /* Tránh chồng lấp */
  z-index: 2;
}

.sidebar-header {
  padding: 20px;
  border-bottom: 1px solid #e9ecef;
  background: white;
}

.sidebar__info-icon {
  width: 16px;
  height: 16px;
  opacity: 0.6;
}

.header-item {
  font-weight: 500;
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.sidebar__icon {
  width: 21px;
  height: 18px;
}

.franchise-icon {
  width: 23px;
  height: 22px;
}

.sidebar-content {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
}

.company-item {
  background: #eaf3ff;
  border: 1px solid #d1e3ff;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 12px;
  cursor: pointer;
  transition: all 0.2s;
}

.company-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}

.company-name {
  font-size: 13px;
  font-weight: 600;
  color: #212529;
}

.company-district {
  background-color: #d4edda;
  color: #155724;
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 10px;
  font-weight: 650;
  margin-left: auto;
}

.company-details {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.detail-row {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #6c757d;
}
</style> 