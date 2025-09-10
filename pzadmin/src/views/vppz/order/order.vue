<template>
  <PanelHead :route="route" />
  <!-- 搜索 -->
  <div class="form">
    <el-form :model="searchForm" :inline="true">
      <el-form-item prop="out_trade_no">
        <el-input v-model="searchForm.out_trade_no" placeholder="订单号" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="onsubmit">查询</el-button>
      </el-form-item>
    </el-form>
  </div>

  <!-- 列表展示 -->
  <el-table :data="tableData.list" style="width: 100%">
    <el-table-column prop="out_trade_no" label="订单号" width="150" fixed="left" />
    <el-table-column prop="hospital_name" label="就诊医院" />
    <el-table-column prop="service_name" label="陪诊服务" />
    <el-table-column label="陪护师头像">
      <template #default="scope">
        <el-image style="width: 40px; height: 40px" :src="scope.row.companion.avatar" />
      </template>
    </el-table-column>
    <el-table-column label="陪护师手机号" width="120">
      <template #default="scope">
        {{ scope.row.companion.mobile }}
      </template>
    </el-table-column>
    <el-table-column prop="price" label="总价" />
    <el-table-column prop="paidPrice" label="已付" />
    <el-table-column label="下单时间" width="120">
      <template #default="scope">
        <span style="margin-left: 10px">
          {{ dayjs(scope.row.companion.order_start_time).format('YYYY-MM-DD') }}
        </span>
      </template>
    </el-table-column>
    <el-table-column label="订单状态">
      <template #default="scope">
        <el-tag :type="statusMap(scope.row.trade_state)">{{ scope.row.trade_state }}</el-tag>
      </template>
    </el-table-column>
    <el-table-column prop="service_state" label="接单状态" />
    <el-table-column prop="tel" label="联系人手机号" width="120" />
    <el-table-column label="操作" width="100" fixed="right">
      <template #default="scope">
        <!-- 操作气泡弹窗 -->
        <el-popconfirm
          :icon="InfoFilled"
          icon-color="#626AEF"
          title="是否确认完成"
          placement="left"
          v-if="scope.row.trade_state === '待服务'"
        >
          <template #reference>
            <el-button type="primary" link>服务完成</el-button>
          </template>
          <template #actions="{ confirm, cancel }">
            <el-button size="small">否</el-button>
            <el-button type="primary" size="small" @click="confirmEvent(scope.row.out_trade_no)">
              是
            </el-button>
          </template>
        </el-popconfirm>
        <el-button v-else type="primary" link disabled>暂无服务</el-button>
      </template>
    </el-table-column>
  </el-table>

  <!-- 分页标识 -->
  <div class="pagination-info">
    <el-pagination
      v-model:current-page="paginationData.pageNum"
      :page-size="paginationData.pageSize"
      :background="false"
      size="small"
      layout="total, prev, pager, next"
      :total="tableData.total"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
    />
  </div>
</template>

<script setup>
import { adminOrder, updateOrder } from '@/api/index.js'
import { onMounted, reactive } from 'vue'
import PanelHead from '@/components/PanelHead.vue'
import { Clock, Delete, InfoFilled } from '@element-plus/icons-vue'
import { useRoute } from 'vue-router'
import dayjs from 'dayjs'

const route = useRoute()

//分页数据
const paginationData = reactive({
  pageNum: 1,
  pageSize: 10
})
//列表数据
const tableData = reactive({
  list: [],
  table: 0
})

//订单状态对应
const statusMap = (key) => {
  const obj = {
    已取消: 'info',
    待支付: 'warning',
    已完成: 'success'
  }
  if (!key) {
    return 'success'
  }
  return obj[key]
}

//表单搜索
const searchForm = reactive({
  out_trade_no: ''
})
const onsubmit = () => {
  getListData(searchForm)
}

//封装获取列表数据方法
const getListData = (params = {}) => {
  adminOrder({ ...params,...paginationData}).then((response) => {
    // console.log('response.data:', response.data)
    const { list, total } = response.data.data
    tableData.list = list
    tableData.total = total
    console.log('tableData.list:', tableData.list)
  })
}

//分页 页码回调
const handleSizeChange = (size) => {
  paginationData.pageSize = size
  getListData()
}
//分页 当前页回调
const handleCurrentChange = (val) => {
  paginationData.pageNum = val
  getListData()
}

onMounted(() => {
  getListData()
})

const confirmEvent = (id) => {
  updateOrder({ id: id }).then(({ data }) => {
    if (data.code === 10000) {
      getListData()
    }
  })
}
</script>

<style scoped lang="less">
.form {
  display: flex;
  justify-content: flex-end;
  padding: 10px 0 10px 10px;
  background-color: #fff;
}
</style>
