<template>
  <div class="container">
    <div class="header">我的订单</div>
    <van-tabs v-model:active="active" @click-tab="onClickTab">
      <van-tab title="全部" name="" />
      <van-tab title="待支付" name="1" />
      <van-tab title="待服务" name="2" />
      <van-tab title="已完成" name="3" />
      <van-tab title="已取消" name="4" />
    </van-tabs>

    <!-- 订单列表 -->
    <van-row
      v-for="item in order"
      :key="item.out_trade_no"
      class="order-item"
      @click="goDetail(item)"
    >
      <van-col span="5">
        <van-image :src="item.serviceImg" height="50px" width="50px" radius="5" />
      </van-col>
      <van-col span="14">
        <div class="text1">{{ item.service_name }}</div>
        <div class="text2">
          <div>预约时间: {{ item.starttime }}</div>
        </div>
      </van-col>
      <van-col span="5" :style="{ color: colorMap[item.trade_state] }" class="text2">
        {{ item.trade_state }}
        <Counter :second="item.timer" v-if="item.trade_state === '待支付'" />
      </van-col>
    </van-row>
    <div class="bottom-text">没有更多了</div>
  </div>
</template>

<script setup>
import { ref, getCurrentInstance, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import Counter from '@/components/counter.vue'

const router = useRouter()

//获取当前vue实例
const { proxy } = getCurrentInstance()

const active = ref('')
//接收接口返回内容
const order = ref([])

//首次进入就请求
onMounted(() => {
  // console.log('onMounted 触发')
  getOrderList('')
})

//获取订单列表（请求封装）
const getOrderList = async (state) => {
  // console.log('state:', state)
  const { data } = await proxy.$api.orderList({ state })
  order.value = data.data
  console.log('order.value:', order.value)
  data.data.forEach((item) => {
    item.timer = item.order_start_time + 7200000 - Date.now()
  })
}
//点击触发回调函数
const onClickTab = (item) => {
  getOrderList(item.name)
}

const colorMap = {
  待支付: '#ffa200',
  待服务: '#1da6fd',
  已完成: '#21c521',
}
//点击订单跳转详情页面
const goDetail = (item) => {
  router.push('/detail?oid=' + item.out_trade_no)
}
</script>

<style scoped lang="less">
.container {
  background-color: #f0f0f0;
  height: 100vh;
}

.header {
  background-color: #fff;
  line-height: 40px;
  text-align: center;
  font-size: 16px;
  font-weight: bold;
}

.order-item {
  background-color: #fff;
  padding: 15px;
  margin: 8px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  cursor: pointer;

  &:hover {
    background-color: #f9f9f9;
  }

  .text1 {
    font-size: 16px;
    line-height: 25px;
    font-weight: bold;
    color: #333;
  }

  .text2 {
    font-size: 14px;
    line-height: 20px;
    color: #999999;
    margin-top: 5px;
  }

  .price {
    font-size: 16px;
    color: #ff6b35;
    font-weight: bold;
    text-align: right;
  }

  .status {
    font-size: 12px;
    color: #999;
    text-align: right;
    margin-top: 5px;
  }
}

.empty-state {
  text-align: center;
  padding: 50px;
  color: #999;
}

.bottom-text {
  line-height: 50px;
  text-align: center;
  color: #999999;
}
</style>
