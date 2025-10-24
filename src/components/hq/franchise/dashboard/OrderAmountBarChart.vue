<template>
  <div>
    <Bar
      v-if="chartData && chartData.length"
      :data="barData"
      :options="barOptions"
      style="max-width: 900px; height: 280px; margin: 0 auto"
    />
    <div v-else style="text-align:center; color:#888; padding:32px 0;">
      Không có dữ liệu.
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { Bar } from 'vue-chartjs'

const props = defineProps({
  chartData: {
    type: Array,
    default: () => []
  },
  month: Number,
  isFranchiseSelected: {
    type: Boolean,
    default: false
  },
  selectedFranchiseId: [String, Number],
  trendVisible: {
    type: Boolean,
    default: false
  }
})

const barData = computed(() => {
  const labels = props.chartData.map(item => item.franchiseName)
  const bar = {
    label: 'Số tiền đặt hàng',
    data: props.chartData.map(item => item.orderAmount),
    backgroundColor: props.chartData.map((_, index) => colorPalette[index % colorPalette.length]),
    borderRadius: 6,
    type: 'bar',
    order: 1
  }
  if (props.trendVisible) {
    return {
      labels,
      datasets: [
        bar,
        {
          label: 'Xu hướng',
          data: props.chartData.map(item => item.orderAmount),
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
    labels,
    datasets: [bar]
  }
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

const barOptions = {
  responsive: true,
  plugins: {
    legend: { display: false },
    title: { display: false },
    tooltip: {
      callbacks: {
        label: function (context) {
          const value = context.raw
          return 'Số tiền đặt hàng: ' + value.toLocaleString() + 'đ'
        }
      }
    }
  },
  scales: {
    y: {
      beginAtZero: true,
      ticks: {
        callback: value => {
          if (value >= 1_000_000) return (value / 1_000_000) + 'M'
          if (value >= 1_000) return (value / 1_000) + 'K'
          return value
        }
      }
    },
    x: {
      ticks: {
        display: false
      }
    }
  }
}
</script>