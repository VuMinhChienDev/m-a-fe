
<template>
  <div v-if="visible" class="modal-overlay" @click="handleOverlayClick">
    <div class="modal-container" @click.stop>
      <div class="modal-header">
        <h2>Đơn hàng</h2>
        <button class="close-btn" @click="$emit('close')">×</button>
      </div>
      
      <div class="modal-content" ref="printContent">
        <div class="document-header">
          <h1 class="document-title">Xác nhận đơn hàng</h1>
          <div class="document-info">
            <div class="info-left">
              <p>Số văn bản: {{ order?.code || 'RT74788' }}</p>
              <p>Ngày phát hành: {{ formatDate(new Date()) }}</p>
            </div>
            <div class="info-right">
              <p>Người phụ trách: {{ auth.userName }}</p>
              <p>Liên hệ: {{ auth.userEmail }}</p>
            </div>
          </div>
        </div>

        <div class="section">
          <h3 class="section-title">Thông tin chi nhánh</h3>
          <div class="info-grid">
            <div class="info-row">
              <span class="label">Tên chi nhánh:</span>
              <span class="value">{{ order?.franchiseName }}</span>
              <span class="label">Mã chi nhánh:</span>
              <span class="value">{{ order?.franchiseCode }}</span>
            </div>
            <div class="info-row">
              <span class="label">Người đại diện:</span>
              <span class="value">{{ order?.ceoName }}</span>
              <span class="label">Mã số doanh nghiệp:</span>
              <span class="value">{{ order?.businessNumber }}</span>
            </div>
            <div class="info-row">
              <span class="label">Địa chỉ:</span>
              <span class="value full-width">{{ order?.franchiseAddress }}</span>
              <span class="label">Số điện thoại:</span>
              <span class="value">{{ order?.franchisePhone }}</span>
            </div>
          </div>
        </div>

        <div class="section">
          <h3 class="section-title">Thông tin đơn hàng</h3>
          <div class="info-grid">
            <div class="info-row">
              <span class="label">Số đơn hàng:</span>
              <span class="value">{{ order?.code }}</span>
              <span class="label">Ngày yêu cầu đơn hàng:</span>
              <span class="value">{{ formatDate(order?.orderDate) }}</span>
            </div>
            <div class="info-row">
              <span class="label">Tổng số lượng đơn hàng:</span>
              <span class="value">{{ order?.totalQuantity }} cái</span>
              <span class="label">Tổng giá trị đơn hàng:</span>
              <span class="value">{{ formatCurrency(order?.totalAmount) }}</span>
            </div>
          </div>
        </div>

        <div class="section">
          <h3 class="section-title">Thông tin vật liệu</h3>
          <table class="product-table">
            <thead>
              <tr>
                <th>STT</th>
                <th>Mã vật liệu</th>
                <th>Tên vật liệu</th>
                <th>Loại vật liệu</th>
                <th>Nhóm vật liệu</th>
                <th>Quy cách</th>
                <th>Đơn giá</th>
                <th>Số lượng</th>
                <th>Đơn vị</th>
                <th>Thành tiền</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(product, index) in order?.products" :key="index">
                <td>{{ index + 1 }}</td>
                <td>{{ product.code }}</td>
                <td>{{ product.name }}</td>
                <td>{{ product.productTypeName }}</td>
                <td>{{ product.productGroupName }}</td>
                <td>{{ product.spec }}</td>
                <td>{{ formatCurrency(product.salePrice) }}</td>
                <td>{{ product.quantity }}</td>
                <td>{{ product.unit }}</td>
                <td>{{ formatCurrency(product.salePrice * product.quantity) }}</td>
              </tr>
              <tr class="total-row">
                <td colspan="8" class="total-label">Tổng cộng</td>
                <td>{{ order?.totalQuantity }}</td>
                <td>{{ formatCurrency(order?.totalAmount) }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="signature-section">
          <div class="signature-info">
            <div class="signature-container">
              <span class="signature-text">Người phụ trách: {{ auth.userName }} <span class="seal-text">(Chữ ký)</span></span>
              <img 
                v-if="auth.userSignUrl" 
                :src="auth.userSignUrl" 
                alt="Chữ ký" 
                class="signature-image"
              >
            </div>
          </div>
          <button class="print-btn" @click="handlePrint">In đơn hàng</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useAuthStore } from '@/stores/auth'

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  order: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['close'])

const auth = useAuthStore()
const printContent = ref(null)

const handleOverlayClick = () => {
  emit('close')
}

const formatDate = (date) => {
  if (!date) return ''
  const d = new Date(date)
  return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`
}

const formatCurrency = (amount) => {
  if (!amount) return '0 VNĐ'
  return new Intl.NumberFormat('vi-VN').format(amount) + ' VNĐ'
}

const handlePrint = () => {
  const printWindow = window.open('', '_blank')
  const printContentElement = document.querySelector('.modal-content')
  const printContentHTML = printContentElement ? printContentElement.innerHTML : ''
  
  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>In đơn hàng</title>
      <meta charset="utf-8">
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        .print-btn {
          display: none !important;
        }
        @media print {
          .print-btn {
            display: none !important;
          }
        }
        body {
          font-family: 'Arial', sans-serif;
          font-size: 12px;
          line-height: 1.4;
          color: #333;
          padding: 20px;
        }
        
        .document-header {
          text-align: center;
          margin-bottom: 30px;
          border-bottom: 2px solid #333;
          padding-bottom: 15px;
        }
        
        .document-title {
          font-size: 24px;
          font-weight: bold;
          margin-bottom: 15px;
        }
        
        .document-info {
          display: flex;
          justify-content: space-between;
          font-size: 12px;
          color: #666;
        }
        .info-left {
          text-align: left;
          flex: 1;
        }
        .info-right {
          text-align: right;
          flex: 1;
        }
        
        .section {
          margin-bottom: 25px;
        }
        
        .section-title {
          font-size: 14px;
          font-weight: bold;
          margin-bottom: 10px;
          padding: 8px 12px;
          background: #f5f5f5;
          border-left: 4px solid #333;
        }
        
        .info-grid {
          border: 1px solid #ddd;
        }
        
        .info-row {
          display: flex;
          border-bottom: 1px solid #eee;
        }
        
        .info-row:last-child {
          border-bottom: none;
        }
        
        .label {
          background: #f8f9fa;
          padding: 8px 12px;
          font-weight: bold;
          border-right: 1px solid #eee;
          min-width: 100px;
        }
        
        .value {
          padding: 8px 12px;
          flex: 1;
          border-right: 1px solid #eee;
        }
        
        .value:last-child {
          border-right: none;
        }
        
        .full-width {
          flex: 2;
        }
        
        .product-table {
          width: 100%;
          border-collapse: collapse;
          border: 1px solid #ddd;
        }
        
        .product-table th,
        .product-table td {
          border: 1px solid #ddd;
          padding: 8px;
          text-align: center;
        }
        
        .product-table th {
          background: #f8f9fa;
          font-weight: bold;
        }
        
        .total-row {
          background: #f8f9fa;
          font-weight: bold;
        }
        
        .total-label {
          text-align: center;
        }
        
        .signature-section {
          margin-top: 30px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        
        .signature-container {
          position: relative;
          display: inline-block;
        }
        
        .signature-text {
          font-size: 14px;
        }

        .seal-text {
          opacity: 0.3;
        }
        
        .signature-image {
          position: absolute;
          top: 50%;
          right: -40px;
          transform: translateY(-50%);
          height: 30px;
          opacity: 1;
          pointer-events: none;
          border: none;
        }
      </style>
    </head>
    <body>
      ${printContentHTML}
    </body>
    </html>
  `)
  
  printWindow.document.close()
  printWindow.focus()
  
  setTimeout(() => {
    printWindow.print()
  }, 250)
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
  max-width: 1000px;
  max-height: 90vh;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #eee;
  background: #f8f9fa;
}

.modal-header h2 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
}

.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #666;
  padding: 0;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: background 0.2s;
}

.close-btn:hover {
  background: #e9ecef;
}

.modal-content {
  padding: 24px;
  overflow-y: auto;
  max-height: calc(90vh - 80px);
}

.document-header {
  text-align: center;
  margin-bottom: 30px;
  border-bottom: 2px solid #333;
  padding-bottom: 15px;
}

.document-title {
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 15px;
}

.document-info {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #666;
}
.info-left {
  text-align: left;
  flex: 1;
}
.info-right {
  text-align: right;
  flex: 1;
}

.section {
  margin-bottom: 25px;
}

.section-title {
  font-size: 14px;
  font-weight: bold;
  margin-bottom: 10px;
  padding: 8px 12px;
  background: #f5f5f5;
  border-left: 4px solid #333;
}

.info-grid {
  border: 1px solid #ddd;
}

.info-row {
  display: flex;
  border-bottom: 1px solid #eee;
}

.info-row:last-child {
  border-bottom: none;
}

.label {
  background: #f8f9fa;
  padding: 8px 12px;
  font-weight: bold;
  border-right: 1px solid #eee;
  min-width: 100px;
  font-size: 12px;
}

.value {
  padding: 8px 12px;
  flex: 1;
  border-right: 1px solid #eee;
  font-size: 12px;
}

.value:last-child {
  border-right: none;
}

/* .full-width {
  flex: 2;
} */

.product-table {
  width: 100%;
  border-collapse: collapse;
  border: 1px solid #ddd;
  font-size: 11px;
}

.product-table th,
.product-table td {
  border: 1px solid #ddd;
  padding: 6px 4px;
  text-align: center;
}

.product-table th {
  background: #f8f9fa;
  font-weight: bold;
  font-size: 11px;
}

.total-row {
  background: #f8f9fa;
  font-weight: bold;
}

.total-label {
  text-align: center;
}

.signature-section {
  margin-top: 30px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.signature-info {
  display: flex;
  align-items: center;
}

.signature-container {
  position: relative;
  display: inline-block;
}

.signature-text {
  font-size: 14px;
}

.signature-text .seal-text {
  opacity: 0.3;
}

.signature-image {
  position: absolute;
  top: 50%;
  right: -40px;
  transform: translateY(-50%);
  height: 40px;
  opacity: 1;
  border: none;
  border-radius: 4px;
  pointer-events: none;
}

.print-btn {
  background: #333;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}

.print-btn:hover {
  background: #555;
}

@media print {
  .print-btn {
    display: none !important;
  }
}
</style>
