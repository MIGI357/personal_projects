<template>
  <PanelHead :route="route" />
  <el-table :data="tableData.list" style="width: 100%">
    <el-table-column prop="id" label="id" />
    <el-table-column prop="name" label="昵称" />
    <el-table-column prop="permissions_id" label="所属组别">
      <template #default="scope">
        {{ permissionName(scope.row.permissions_id) }}
      </template>
    </el-table-column>
    <el-table-column prop="mobile" label="手机号" />

    <el-table-column prop="active" label="状态">
      <template #default="scope">
        <el-tag :type="scope.row.active ? 'success' : 'danger'"
          >{{ scope.row.active ? '正常' : '失效' }}
        </el-tag>
      </template>
    </el-table-column>
    <el-table-column label="创建时间">
      <template #default="scope">
        <div class="flex-box">
          <el-icon>
            <Clock />
          </el-icon>
          <span style="margin-left: 10px">{{ scope.row.create_time }}</span>
        </div>
      </template>
    </el-table-column>
    <el-table-column label="操作">
      <template #default="scope">
        <el-button type="primary" @click="open(scope.row)">编辑</el-button>
      </template>
    </el-table-column>
  </el-table>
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

  <el-dialog v-model="dialogFormVisible" :before-close="beforeClose" width="500px" title="添加权限">
    <el-form ref="formRef" label-position="left" label-width="100px" :model="form" :rules="rules">
      <el-form-item label="手机号" prop="mobile">
        <el-input v-model="form.mobile" disabled />
      </el-form-item>
      <el-form-item label="昵称" prop="name">
        <el-input v-model="form.name" />
      </el-form-item>
      <el-form-item label="菜单权限" prop="permissions_id">
        <el-select v-model="form.permissions_id" placeholder="请选择菜单权限" style="width: 240px">
          <el-option v-for="item in options" :key="item.id" :label="item.name" :value="item.id" />
        </el-select>
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button type="primary" @click="confirm(formRef)">确认</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { authAdmin, menuCreate, menuList, updateUser } from '@/api/index.js'
import { ref, reactive, onMounted } from 'vue'
import dayjs from 'dayjs'
import { Clock } from '@element-plus/icons-vue'
import PanelHead from '@/components/PanelHead.vue'
import { useRoute } from 'vue-router'

const route = useRoute()
// console.log('router', router)

//分页数据
const paginationData = reactive({
  pageNum: 1,
  pageSize: 10,
})
//列表数据
const tableData = reactive({
  list: [],
  table: 0,
})

//存储下拉列表的数据
const options = ref([])
//获取数据
onMounted(() => {
  getListData()
  menuCreate().then((response) => {
    // console.log("下拉",response)
    options.value = response.data.data
  })
})

//根据权限id匹配权限名称
const permissionName = (id) => {
  const data = options.value.find((el) => el.id === id)
  return data ? data.name : '超级管理员'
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

//控制弹窗的显示隐藏
const dialogFormVisible = ref(0)

//关闭弹窗的回调
const beforeClose = () => {
  dialogFormVisible.value = false
  //重置表单，防止数据回显
  formRef.value.resetFields()
}

const formRef = ref(null)
//form的数据
const form = reactive({
  name: '',
  permissions_id: '',
  mobile: '',
})

const rules = reactive({
  name: [{ required: true, message: '请输入昵称', trigger: 'blur' }],
  permissions_id: [{ required: true, message: '请选择菜单权限', trigger: 'blur' }],
})

//请求 列表
const getListData = () => {
  authAdmin(paginationData).then((response) => {
    // console.log(response)
    const { list, total } = response.data.data
    list.forEach((item) => {
      item.create_time = dayjs(item.create_time).format('YYYY-MM-DD')
    })
    tableData.list = list
    tableData.total = total
  })
}

//表单提交
const confirm = async (formEl) => {
  if (!formEl) return
  await formEl.validate((valid, fields) => {
    if (valid) {
      const { name, permissions_id } = form
      updateUser({ name, permissions_id }).then((response) => {
        if (response.data.code === 10000) {
          dialogFormVisible.value = false
          getListData()
        }
      })
    } else {
      console.log('error submit!', fields)
    }
  })
}

//打开编辑
const open = (rowData) => {
  dialogFormVisible.value = true
  Object.assign(form, {
    name: rowData.name,
    permissions_id: rowData.permissions_id,
    mobile: rowData.mobile,
  })
}
</script>

<style scoped lang="less">
.flex-box {
  display: flex;
  align-items: center;
}
</style>
