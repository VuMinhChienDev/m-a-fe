<template>
  <div class="approval-card">
    <div class="approver-role">
      {{
        person.type === "DRAFTER"
          ? "Người soạn thảo"
          : person.type === "APPROVER"
          ? "Người phê duyệt"
          : "Người phối hợp"
      }}
    </div>
    <div class="approver-name">{{ person.userName }}</div>
    <div class="approver-position"
      >{{ person.positionName }} / {{ person.departmentName }}</div
    >
    <div
      class="approval-status-text"
      :class="{
        rejected: person.status === 'REJECTED',
        approved: person.status === 'APPROVED',
        black:
          person.status === 'DRAFTED' ||
          person.status === 'EXPECTED' ||
          person.status === 'WAITING',
      }"
      >{{ getStatusText(person.status) }}</div
    >
    <div class="signature-area">
      <img
        v-if="
          (person.status === 'APPROVED' || person.status === 'REJECTED') &&
          person.signUrl
        "
        :src="person.signUrl"
        alt="Chữ ký"
        class="signature-img"
      />
      <!-- Ẩn chữ ký/placeholder đối với người chưa phê duyệt -->
    </div>
    <div class="approval-date">
      {{
        person.status === "REJECTED"
          ? "Ngày từ chối: "
          : person.status === "APPROVED"
          ? "Ngày phê duyệt: "
          : ""
      }}{{ formatDate(person.processedAt) }}
    </div>
    <div class="approval-comment">{{ person.opinion }}</div>
  </div>
</template>
<script setup>
const props = defineProps({ person: Object });
function getStatusText(status) {
  if (status === "DRAFTED") return "Dự thảo";
  if (status === "APPROVED") return "Phê duyệt";
  if (status === "REJECTED") return "Từ chối";
  if (status === "WAITING") return "Đang chờ";
  if (status === "EXPECTED") return "Dự kiến";
  return status || "";
}
function formatDate(dateString) {
  if (!dateString) return "";
  const date = new Date(dateString);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
    2,
    "0"
  )}-${String(date.getDate()).padStart(2, "0")}`;
}
</script>
<style scoped>
.approval-card {
  min-width: 160px;
  max-width: 180px;
  padding: 12px 8px;
  border: 1px solid #eaeaea;
  border-radius: 8px;
  background: none;
  text-align: center;
  font-size: 13px;
}
.approver-role {
  font-size: 13px;
  font-weight: 600;
  color: #059669;
  margin-bottom: 4px;
}
.approver-name {
  font-size: 15px;
  font-weight: bold;
  color: #111;
  margin-bottom: 2px;
}
.approver-position {
  font-size: 12px;
  color: #666;
  margin-bottom: 4px;
}
.approval-status-text.rejected {
  color: #ef4444;
  font-weight: 500;
}
.approval-status-text.approved {
  color: #059669;
  font-weight: 500;
}
.approval-status-text.black {
  color: #222;
  font-weight: 500;
}
.signature-area {
  height: 40px;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  background: white;
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.signature-img {
  width: 60px;
  height: 32px;
  object-fit: contain;
}
.signature-placeholder {
  width: 60px;
  height: 32px;
  background: #f3f4f6;
  border-radius: 4px;
  line-height: 32px;
  color: #aaa;
  font-size: 12px;
}
.approval-date {
  font-size: 11px;
  color: #666;
  margin-bottom: 2px;
}
.approval-comment {
  font-size: 11px;
  color: #555;
  font-style: italic;
}
</style>
