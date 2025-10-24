<script setup>
import { ref, computed, onMounted } from "vue";
import api from "@/lib/api"; // Giả định rằng đây là instance của axios
import { useAuthStore } from "@/stores/auth";

const authStore = useAuthStore();
const emit = defineEmits(["select-company"]);

const searchQuery = ref("");
const totalCount = ref(0);
const companies = ref([]);
const selectedCompany = ref(null);

onMounted(async () => {
  if (!authStore.accessToken) return; // Chặn nếu không có token

  try {
    const { data } = await api.get("/api/hq/suppliers/list");
    companies.value = data;
    totalCount.value = data.length;
  } catch (error) {
    console.error("Tải danh sách nhà cung cấp thất bại", error);
  }
});

const filteredCompanies = computed(() => {
  if (!searchQuery.value) return companies.value;
  return companies.value.filter((company) =>
    company.name.toLowerCase().includes(searchQuery.value.toLowerCase())
  );
});

const handleCompanyClick = (company) => {
  selectedCompany.value = company;
  emit("select-company", company);
};
</script>

<template>
  <div class="sidebar">
    <div class="sidebar-title">Danh sách nhà cung cấp</div>
    <!-- UI danh sách và chọn nhà cung cấp sẽ được triển khai sau -->
    <div class="sidebar-placeholder">Vui lòng chọn nhà cung cấp.</div>
  </div>
</template>

<style scoped>
.sidebar {
  width: 260px;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 1px 4px rgba(0,0,0,0.05);
  padding: 24px 16px;
  margin-bottom: 24px;
}
.sidebar-title {
  font-size: 1.1rem;
  font-weight: bold;
  margin-bottom: 16px;
  color: #4066fa;
}
.sidebar-placeholder {
  color: #aaa;
  padding: 32px 0;
  text-align: center;
}
</style>
