<template>
  <div style="display: flex; flex-direction: column; align-items: center;">
    <Doughnut
      v-if="filteredData.length"
      :key="selectedFranchiseId + '-' + props.month"
      :data="doughnutData"
      :options="doughnutOptions"
      style="width: 220px; height: 220px; display: block;"
    />
    <div v-else style="text-align:center; color:#888; padding:32px 0;">
      Không có dữ liệu.
    </div>
    <div v-if="filteredData.length" class="custom-legend" style="margin-top: 12px; display: flex; flex-wrap: wrap; gap: 12px 20px; justify-content: center;">
      <div v-for="(label, idx) in doughnutData.labels" :key="idx" style="display: flex; align-items: center; min-width: 84px;">
        <span :style="{display:'inline-block', width:'13px', height:'13px', background: doughnutData.datasets[0].backgroundColor[idx], marginRight:'6px', borderRadius:'3px'}"></span>
        <span style="min-width: 84px;">{{ label }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { Doughnut } from 'vue-chartjs'

const props = defineProps({
  chartData: {
    type: Array,
    default: () => []
  },
  month: Number,
  selectedFranchiseId: [String, Number]
})

// Tổng hợp theo tháng và sản phẩm
const filteredData = computed(() => {
  const monthData = props.chartData.filter(item => item.month === props.month)
  // Tổng hợp theo sản phẩm
  const productMap = {}
  monthData.forEach(item => {
    const key = item.productName || item.productId
    if (!productMap[key]) {
      productMap[key] = 0
    }
    productMap[key] += item.returnQuantity
  })
  return Object.entries(productMap).map(([product, qty]) => ({ product, qty }))
})

const colorPalette = [
  '#3867F4', // Xanh đậm
  '#FF8855', // Cam nhạt
  '#EAF0FA', // Xám/xanh rất nhạt
  '#A259F7', // Tím
  '#FFC145', // Vàng mù tạt
  '#F7B2B7', // Hồng nhạt (phụ)
  '#B5EAD7', // Xanh bạc hà (phụ)
  '#B2C7DA', // Xanh xám nhạt (phụ)
  '#F6EAC2', // Vàng nhạt (phụ)
  '#C3C8E6'  // Tím nhạt (phụ)
]

const doughnutData = computed(() => {
  // Sắp xếp dữ liệu theo số lượng
  const sortedData = filteredData.value
    .map(item => ({
      label: item.product,
      value: item.qty
    }))
    .sort((a, b) => b.value - a.value)

  // Tách top 10 và phần còn lại
  const top10 = sortedData.slice(0, 10)
  const others = sortedData.slice(10)
  
  let labels = top10.map(item => item.label)
  let data = top10.map(item => item.value)
  
  // Nếu có phần còn lại, gộp vào "Khác"
  if (others.length > 0) {
    const othersSum = others.reduce((sum, item) => sum + item.value, 0)
    labels.push('Khác')
    data.push(othersSum)
  }

  return {
    labels,
    datasets: [
      {
        data,
        backgroundColor: colorPalette.slice(0, labels.length),
        borderWidth: 2
      }
    ]
  }
})

const doughnutOptions = {
  responsive: false,
  maintainAspectRatio: false,
  cutout: '70%',
  layout: { padding: 0 },
  plugins: {
    legend: {
      display: false
    },
    tooltip: {
      callbacks: {
        label: function (context) {
          const value = context.raw
          const total = context.dataset.data.reduce((a, b) => a + b, 0)
          const percent = total ? ((value / total) * 100).toFixed(1) : 0
          return `${context.label}: ${value} đơn (${percent}%)`
        }
      }
    },
    title: {
      display: false
    }
  },
  animation: {
    animateRotate: true,
    duration: 1200
  },
  rotation: -90,
  circumference: 360
}
</script>

<style scoped>
.custom-legend {
  font-size: 12px;
}
</style>