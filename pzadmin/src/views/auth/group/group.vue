<template>
  <PanelHead :route="router" />
  <div class="btns">
    <el-button :icon="Plus" type="primary" size="small" @click="open(null)">新增</el-button>
  </div>
  <el-table :data="tableData.list" style="width: 100%">
    <el-table-column prop="id" label="id" />
    <el-table-column prop="name" label="昵称" />
    <el-table-column prop="permissionName" label="菜单权限" width="500px" />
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
      <el-form-item prop="id" v-show="false">
        <el-input v-model="form.id" />
      </el-form-item>
      <el-form-item label="名称" prop="name">
        <el-input v-model="form.name" placeholder="请填写权限名称" />
      </el-form-item>
      <el-form-item label="权限" prop="permissions">
        <el-tree
          ref="treeRef"
          :data="permissionData"
          style="max-width: 600px"
          node-key="id"
          show-checkbox
          :default-checked-keys="defaultKeys"
          :default-expanded-keys="[2]"
        />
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
import { ref, reactive, onMounted, nextTick } from 'vue'
import { userGetMenu, userSetMenu, menuList } from '@/api/index.js'
import PanelHead from '@/components/PanelHead.vue'
import { Plus } from '@element-plus/icons-vue'
import { useRoute } from 'vue-router'

const router = useRoute()

//控制弹窗的显示隐藏
const dialogFormVisible = ref(0)

//打开弹窗
const open = (rowData = {}) => {
  dialogFormVisible.value = true
  //弹窗打开 form生成是异步的
  nextTick(() => {
    if (rowData) {
      Object.assign(form, { id: rowData.id, name: rowData.name })
      console.log(rowData)
      treeRef.value.setCheckedKeys(rowData.permission)
    }
  })
}

//form的数据
const form = reactive({
  name: '',
  permissions: '',
  id: '',
})

//分页数据
const paginationData = reactive({
  pageNum: 1,
  pageSize: 10,
})

//树形菜单权限数据
const permissionData = ref([])
onMounted(() => {
  //菜单数据
  userGetMenu().then((response) => {
    // console.log(response)
    permissionData.value = response.data.data
  })
  getListData()
})

//列表数据
const tableData = reactive({
  list: [],
  table: 0,
})

//请求列表数据
const getListData = () => {
  menuList(paginationData).then((response) => {
    // console.log(response)
    const { list, total } = response.data.data
    tableData.list = list
    tableData.total = total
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

//默认选中的权限
const defaultKeys = [4, 5]
const treeRef = ref(null)

const formRef = ref(null)

const rules = reactive({
  name: [{ required: true, message: '请输入权限名称', trigger: 'blur' }],
})

//表单提交
const confirm = async (formEl) => {
  if (!formEl) return
  await formEl.validate((valid, fields) => {
    if (valid) {
      //通过treeRef拿到选择的checkbox数据
      const permissions = JSON.stringify(treeRef.value.getCheckedKeys())
      userSetMenu({ name: form.name, permissions: permissions, id: form.id }).then((response) => {
        console.log(response)
        beforeClose()
        getListData()
      })
    } else {
      console.log('error submit!', fields)
    }
  })
}

//关闭弹窗的回调
const beforeClose = () => {
  dialogFormVisible.value = false
  //重置表单，防止数据回显
  formRef.value.resetFields()
  //树形tree的选择重置
  treeRef.value.setCheckedKeys(defaultKeys)
}
</script>

<style scoped lang="less">
.btns {
  padding: 10px 0 10px 10px;
  background-color: #ffffff;
}
</style>
