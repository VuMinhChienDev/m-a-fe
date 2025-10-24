<template>
  <div class="app">
    <NavBar />
    <div class="main-container">
      <!-- ✅ Kết nối nhận sự kiện -->
      <SideBar @select-company="handleCompanySelect" />
      <!-- ✅ Truyền company -->
      <Info :company="selectedCompany" />
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import NavBar from "@/components/hq/common/NavBar.vue";
import SideBar from "@/components/hq/supplier/SideBar.vue";
import Info from "@/components/hq/supplier/Info.vue";

// ✅ Thêm trạng thái công ty được chọn
const selectedCompany = ref(null);

// ✅ Hàm xử lý khi SideBar phát ra sự kiện
const handleCompanySelect = (company) => {
  selectedCompany.value = company;
  console.log("Công ty được chọn:", company); // Dùng để gỡ lỗi
};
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
