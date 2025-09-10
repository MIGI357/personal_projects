<template>
  <PanelHead :route="router" />
  <div class="btns">
    <el-button :icon="Plus" type="primary" size="small" @click="open(null)">新增</el-button>
    <el-popconfirm :icon="InfoFilled" icon-color="#626AEF" title="是否确认删除">
      <template #reference>
        <el-button :icon="Delete" type="danger" size="small">删除</el-button>
      </template>
      <template #actions="{ confirm, cancel }">
        <el-button size="small">否</el-button>
        <el-button type="danger" size="small" @click="confirmEvent"> 是</el-button>
      </template>
    </el-popconfirm>
  </div>
  <!-- 列表展示 -->
  <el-table :data="tableData.list" style="width: 100%" @selection-change="handleSelectionChange">
    <el-table-column type="selection" width="55" />
    <el-table-column prop="id" label="id" />
    <el-table-column prop="name" label="昵称" />
    <el-table-column label="头像">
      <template #default="scope">
        <el-image style="width: 50px; height: 50px" :src="scope.row.avatar" />
      </template>
    </el-table-column>
    <el-table-column prop="sex" label="性别">
      <template #default="scope">
        {{ scope.row.sex === '1' ? '男' : '女' }}
      </template>
    </el-table-column>
    <el-table-column prop="mobile" label="手机号" />
    <el-table-column prop="active" label="状态">
      <template #default="scope">
        <el-tag :type="scope.row.active ? 'success' : 'danger'">
          {{ scope.row.active ? '正常' : '失效' }}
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

  <!-- 外部弹窗 -->
  <el-dialog
    v-model="dialogFormVisible"
    :before-close="beforeClose"
    width="500px"
    title="陪护师添加"
  >
    <el-form ref="formRef" label-position="left" label-width="100px" :model="form" :rules="rules">
      <el-form-item prop="id" v-show="false">
        <el-input v-model="form.id" />
      </el-form-item>
      <el-form-item label="昵称" prop="name">
        <el-input v-model="form.name" placeholder="请填写名称" />
      </el-form-item>
      <el-form-item label="头像" prop="avatar">
        <el-button v-if="!form.avatar" type="primary" @click="dialogImgVisible = true"
          >点击上传
        </el-button>
        <el-image v-else :src="form.avatar" style="width: 100px; height: 100px" />
      </el-form-item>
      <el-form-item label="性别" prop="sex">
        <el-select v-model="form.sex" placeholder="请选择性别">
          <el-option label="男" value="1" />
          <el-option label="女" value="2" />
        </el-select>
      </el-form-item>
      <el-form-item label="年龄" prop="age">
        <el-input-number v-model="form.age" :min="18" :max="50" />
      </el-form-item>
      <el-form-item label="手机号" prop="mobile">
        <el-input v-model="form.mobile" placeholder="请输入手机号" />
      </el-form-item>
      <el-form-item label="是否生效" prop="active">
        <el-radio-group v-model="form.active">
          <el-radio :value="0" size="large">失效</el-radio>
          <el-radio :value="1" size="large">生效</el-radio>
        </el-radio-group>
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button type="primary" @click="confirm(formRef)">确认</el-button>
      </div>
    </template>
  </el-dialog>

  <!-- 添加图片的弹窗 -->
  <el-dialog v-model="dialogImgVisible" width="680px" title="选择图片">
    <div class="image-list">
      <div
        v-for="(item, index) in fileList"
        :key="item.name"
        class="img-box"
        @click="selectIndex = index"
      >
        <div v-if="selectIndex === index" class="select">
          <el-icon color="#fff">
            <Check />
          </el-icon>
        </div>
        <el-image style="width: 148px; height: 148px" :src="item.url" />
      </div>
    </div>
    <template #footer>
      <div class="dialog-footer">
        <el-button type="danger" @click="dialogImgVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmImage">确认</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, onMounted, nextTick } from 'vue'
import { Clock, Delete, InfoFilled, Plus } from '@element-plus/icons-vue'
import { companion, photoList, companionList, deleteCompanion } from '@/api/index.js'
import { ElMessage } from 'element-plus'
import dayjs from 'dayjs'
import PanelHead from '@/components/PanelHead.vue'
import { useRoute } from 'vue-router'

const router = useRoute()

onMounted(() => {
  photoList().then((res) => {
    if (res.data.code === 10000) {
      fileList.value = res.data.data
      // console.log('fileList', fileList)
    } else {
      console.log('error', res)
    }
  })
  getListData()
})

const dialogFormVisible = ref(false)
const dialogImgVisible = ref(false) //选择头像弹窗
const fileList = ref([]) //头像列表
const selectIndex = ref(0)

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

const getListData = () => {
  companionList(paginationData).then((response) => {
    // console.log('response.data', response.data)
    const { list, total } = response.data.data
    list.forEach((item) => {
      item.create_time = dayjs(item.create_time).format('YYYY-MM-DD')
    })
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

const formRef = ref(null)
//form的数据
const form = reactive({
  id: '',
  mobile: '',
  active: 1,
  age: 28,
  avatar: '',
  name: '',
  sex: '',
})
//rules
const rules = reactive({
  name: [{ required: true, message: '请输入昵称', trigger: 'blur' }],
  avatar: [{ required: true, message: '请输入头像' }],
  sex: [{ required: true, message: '请输入性别', trigger: 'change' }],
  mobile: [{ required: true, message: '请输入电话', trigger: 'blur' }],
})

//打开弹窗或编辑
const open = (rowData) => {
  dialogFormVisible.value = true
  //弹窗打开 form生成是异步的
  nextTick(() => {
    //如果数据存在则是编辑
    if (rowData) {
      Object.assign(form, rowData)
      console.log(rowData)
    }
  })
}

//关闭弹窗
const beforeClose = () => {
  dialogFormVisible.value = false
  formRef.value.resetFields()
}

//选择头像后确认
const confirmImage = () => {
  form.avatar = fileList.value[selectIndex.value].url
  dialogImgVisible.value = false
}

//confirm 触发表单校验
const confirm = async (formEl) => {
  if (!formEl) return
  await formEl.validate((valid, fields) => {
    if (valid) {
      companion(form).then((res) => {
        if (res.data.code === 10000) {
          ElMessage.success('成功')
          beforeClose()
          getListData()
        } else {
          ElMessage.error(res.data.data.message)
        }
      })
    } else {
      console.log('error submit!', fields)
    }
  })
}

const selectTableData = ref([])
//点击checkbox的回调函数
const handleSelectionChange = (val) => {
  selectTableData.value = val.map((item) => {
    // console.log('item', item)
    return { id: item.id }
  })
  // console.log('selectTableData.value', selectTableData.value)
}

//批量删除
const confirmEvent = () => {
  if (selectTableData.value.length === 0) {
    return ElMessage.warning('请选择至少一项数据')
  } else {
    deleteCompanion({ id: selectTableData.value }).then((response) => {
      if (response.data.code === 10000) {
        getListData()
      }
    })
  }
}
</script>

<style scoped lang="less">
.btns {
  padding: 10px 0 10px 10px;
  background-color: #fff;
}

.image-list {
  display: flex;
  align-items: center;
  flex-wrap: wrap;

  .img-box {
    position: relative;

    .select {
      position: absolute;
      left: 0px;
      top: 0px;
      width: 24px;
      height: 24px;
      background-color: #67c23a;
      z-index: 999;
      display: flex;
      justify-content: center;
      align-items: center;
    }
  }

  .el-image {
    margin-right: 10px;
    margin-bottom: 10px;
  }
}
</style>
