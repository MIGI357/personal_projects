<template>
  <div class="dashboard">
    <!-- 顶部 -->
    <PanelHead :route="route" />

    <!-- 用户信息 -->
    <div class="user-card">
      <img class="avatar" :src="user.user_img" />
      <div class="info">
        <h2>{{ user.user_name }}</h2>
        <p>当前权限：{{ user.permission }}</p>
        <p>登录的ip：{{ user.ip }}</p>
      </div>
    </div>

    <!-- 统计卡片 -->
    <div class="stats">
      <div class="stat-item red">
        <i class="icon">💰</i>
        <div>
          <h3>{{ getNum('待支付') }}</h3>
          <span>待支付</span>
        </div>
      </div>
      <div class="stat-item purple">
        <i class="icon">📅</i>
        <div>
          <h3>{{ getNum('待服务') }}</h3>
          <span>待服务</span>
        </div>
      </div>
      <div class="stat-item blue">
        <i class="icon">✅</i>
        <div>
          <h3>{{ getNum('已完成') }}</h3>
          <span>已完成</span>
        </div>
      </div>
      <div class="stat-item green">
        <i class="icon">❌</i>
        <div>
          <h3>{{ getNum('已取消') }}</h3>
          <span>已取消</span>
        </div>
      </div>
    </div>

    <!-- 折线图 -->
    <div ref="chartRef" class="chart"></div>
  </div>
</template>

<script setup>
import PanelHead from '@/components/PanelHead.vue'
import { useRoute } from 'vue-router'
import { reportDash } from '@/api/index.js'
import { ref, onMounted, reactive } from 'vue'
import * as echarts from 'echarts'

const route = useRoute()

const user = reactive({
  user_img: '',
  user_name: '',
  ip: '',
  permission: ''
})

const types = ref([])
const typeList = ref([])

const chartRef = ref(null)
let chart = null

const getNum = (state) => {
  const item = types.value.find(t => t.state === state)
  return item ? item.num : 0
}

const initChart = () => {
  if (!chart) {
    chart = echarts.init(chartRef.value)
  }
  const option = {
    tooltip: {
      trigger: 'axis'
    },
    xAxis: {
      type: 'category',
      data: typeList.value.map(item => item.date)
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '订单数',
        type: 'line',
        smooth: true,
        data: typeList.value.map(item => item.order_sum)
      }
    ]
  }
  chart.setOption(option)
}

onMounted(() => {
  reportDash().then((res) => {
    const data = res.data.data
    Object.assign(user, data.user)
    types.value = data.types
    typeList.value = data.typeList
    initChart()
  })
})
</script>

<style scoped lang="less">
.dashboard {
  padding: 20px;
}
.user-card {
  display: flex;
  align-items: center;
  background: #fff;
  padding: 16px;
  border-radius: 8px;
  margin-bottom: 16px;
}
.avatar {
  width: 80px;
  height: 80px;
  border-radius: 50%;
}
.info {
  margin-left: 16px;
}
.stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 20px;
}
.stat-item {
  display: flex;
  align-items: center;
  background: #fff;
  padding: 12px;
  border-radius: 8px;
}
.icon {
  font-size: 32px;
  margin-right: 12px;
}
.red { color: #e74c3c; }
.purple { color: #9b59b6; }
.blue { color: #3498db; }
.green { color: #2ecc71; }
.chart {
  width: 100%;
  height: 400px;
  background: #fff;
  border-radius: 8px;
  padding: 12px;
}
</style>
