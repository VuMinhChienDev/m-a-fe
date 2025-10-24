<template>
  <div>
    <Bar v-if="chartData && chartData.length" :data="barData" :options="barOptions" style="max-width: 900px; height: 280px; margin: 0 auto" />
    <div v-else style="text-align:center; color:#888; padding:32px 0;">Không có dữ liệu.</div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { Bar } from 'vue-chartjs'

const props = defineProps({
  chartData: {
    type: Array,
    default: () => []
  },
  trendVisible: {
    type: Boolean,
    default: false
  },
  selectedFranchiseId: [String, Number]
})

const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);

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
];

const formatYAxis = value => {
  if (value === 0) return '0đ';
  if (value >= 1000) return (value / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
  return value.toLocaleString() + 'đ';
};

const animatedPoints = ref(0)
watch(() => props.trendVisible, (val) => {
  if (val) {
    animatedPoints.value = 0
    animatePoints()
  } else {
    animatedPoints.value = 0
  }
})

// Khi thay đổi chi nhánh, nếu trendVisible là true thì đặt lại animation
watch(
  () => props.selectedFranchiseId,
  () => {
    if (props.trendVisible) {
      animatedPoints.value = 0
      animatePoints()
    }
  }
)

function animatePoints() {
  let i = 0
  const total = 12
  function step() {
    if (i <= total) {
      animatedPoints.value = i
      i++
      setTimeout(step, 120)
    }
  }
  step()
}

function pastelToAlpha(color, alpha = 0.15) {
  // Chuyển HEX sang rgba
  if (color.startsWith('#')) {
    const hex = color.replace('#', '')
    const bigint = parseInt(hex, 16)
    const r = (bigint >> 16) & 255
    const g = (bigint >> 8) & 255
    const b = bigint & 255
    return `rgba(${r},${g},${b},${alpha})`
  }
  // Nếu đã là rgba thì giữ nguyên
  return color
}

const barData = computed(() => {
  const monthMap = {}
  props.chartData.forEach(item => {
    monthMap[item.month] = item.orderAmount
  })
  const isMonthly = props.chartData.length && props.chartData[0].month !== undefined
  const bar = {
    label: 'Số tiền đặt hàng',
    data: isMonthly ? MONTHS.map(m => monthMap[m] ?? null) : props.chartData.map(item => item.orderAmount),
    backgroundColor: props.trendVisible
      ? (isMonthly
        ? colorPalette.map(c => pastelToAlpha(c, 0.15))
        : colorPalette.slice(0, props.chartData.length).map(c => pastelToAlpha(c, 0.15)))
      : (isMonthly ? colorPalette : colorPalette.slice(0, props.chartData.length)),
    borderRadius: 6,
    type: 'bar',
    order: 1
  }
  if (props.trendVisible && isMonthly) {
    const lineData = MONTHS.map((m, idx) => idx < animatedPoints.value ? (monthMap[m] ?? null) : null)
    return {
      labels: MONTHS.map(m => `Tháng ${m}`),
      datasets: [
        bar,
        {
          label: 'Xu hướng',
          data: lineData,
          type: 'line',
          order: 2,
          borderColor: '#1a6ed8',
          backgroundColor: '#fff',
          pointBackgroundColor: '#1a6ed8',
          pointBorderColor: '#1a6ed8',
          pointRadius: 7,
          pointHoverRadius: 10,
          borderWidth: 3,
          fill: false,
          tension: 0.35,
          spanGaps: true,
          showLine: true
        }
      ]
    }
  }
  return {
    labels: isMonthly ? MONTHS.map(m => `Tháng ${m}`) : (props.chartData.map(item => item.franchiseName || item.name || item.franchise || item.franchise_id || 'Chi nhánh')),
    datasets: [bar]
  }
})

const barOptions = {
  responsive: true,
  plugins: {
    legend: { display: false },
    title: { display: false }
  },
  scales: {
    y: {
      beginAtZero: true,
      ticks: {
        callback: formatYAxis
      },
      grid: { display: false }
    },
    x: {
      ticks: {
        display: false
      },
      grid: { display: false }
    }
  }
}
</script>

<style scoped>
.chartjs-render-monitor {
  font-size: 12px !important;
}
</style>