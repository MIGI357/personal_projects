<template>
  <el-row class="login-container" justify="center" align="middle">
    <el-card style="max-width: 480px">
      <template #header>
        <div class="card-header">
          <img :src="imgUrl" alt="" />
        </div>
      </template>
      <div class="jump-link">
        <el-link type="primary" @click="handleChange"
          >{{ formType ? '返回登录' : '注册账号' }}
        </el-link>
      </div>
      <el-form :model="loginForm" class="demo-ruleForm" :rules="rules" ref="LoginRormRef">
        <el-form-item prop="userName">
          <el-input v-model="loginForm.userName" placeholder="手机号" prefix-icon="UserFilled" />
        </el-form-item>
        <el-form-item prop="passWord">
          <el-input
            v-model="loginForm.passWord"
            type="password"
            placeholder="密码"
            prefix-icon="Lock"
          />
        </el-form-item>
        <el-form-item prop="validCode" v-if="formType" style="cursor: pointer">
          <el-input v-model="loginForm.validCode" placeholder="验证码" prefix-icon="Lock">
            <template #append>
              <span @click="countDownChange">{{ countDown.validText }}</span>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" style="width: 100%" @click="submitForm(LoginRormRef)">
            {{ formType ? '注册账号' : '登录账号' }}
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </el-row>
</template>

<script setup>
import { ref, reactive, computed,toRaw } from 'vue'
import { ElMessage } from 'element-plus'
import { getCode, userAuthentication, userLogin, menuPermission } from '@/api/index.js'
import router from '@/router/index.js'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'

const imgUrl = new URL('../../../public/images/login-head.png', import.meta.url).href
//切换表单(0登录，1注册)
const formType = ref(0)
//点击切换登录注册
const handleChange = () => {
  formType.value = !formType.value
}
//表单数据
const loginForm = reactive({
  userName: '',
  passWord: '',
  validCode: '',
})

const validatorUser = (rule, value, callback) => {
  if (value === '' || value === null || value === '') {
    callback(new Error('请输入手机号'))
  } else {
    const phoneReg = /^1(3[0-9]|4[01456879]|5[0-35-9]|6[2567]|7[0-8]|8[0-9]|9[0-35-9])\d{8}$/
    phoneReg.test(value) ? callback() : callback(new Error('手机号格式错误，请输出正确手机号'))
  }
}
const validatorPass = (rule, value, callback) => {
  if (value === '' || value === null || value === '') {
    callback(new Error('请输入密码'))
  } else {
    const passwordReg = /^[a-zA-Z0-9_-]{4,16}$/
    passwordReg.test(value) ? callback() : callback(new Error('密码格式错误'))
  }
}
//表单校验
const rules = reactive({
  userName: [{ validator: validatorUser, trigger: 'blur' }],
  passWord: [{ validator: validatorPass, trigger: 'blur' }],
  validCode: [],
})

//验证码倒计时
const countDown = reactive({
  validText: '获取验证码',
  Time: 60,
})
//计时器是否存在的标识
let flag = false
//开启倒计时
const countDownChange = () => {
  if (flag) {
    return
  }
  //手机号验证
  const phoneReg = /^1(3[0-9]|4[01456879]|5[0-35-9]|6[2567]|7[0-8]|8[0-9]|9[0-35-9])\d{8}$/
  if (!loginForm.userName || !phoneReg.test(loginForm.userName)) {
    return ElMessage({
      message: '请检查手机号是否正确',
      type: 'error',
    })
  }
  //开启计时器
  const timer = setInterval(() => {
    if (countDown.Time >= 1) {
      countDown.Time -= 1
      countDown.validText = `剩余${countDown.Time}s`
    } else {
      countDown.Time = 60
      countDown.validText = '获取验证码'
      flag = false
      clearInterval(timer)
    }
  }, 1000)
  flag = true
  getCode({ tel: loginForm.userName })
    .then((response) => {
      console.log('完整响应:', response)
      console.log('业务数据:', response.data)

      // code在response.data中
      if (response.data.code === 10000) {
        ElMessage.success('成功发送')
      }
    })
    .catch((error) => {
      console.log('网络错误:', error)
      // 这里只处理网络错误、超时等HTTP错误
      ElMessage.error('网络请求失败')
    })
}

const store = useStore()

const routerList = computed(() => store.state.menu.routerList)

const LoginRormRef = ref()
//表单提交
const submitForm = async (formEl) => {
  if (!formEl) return
  //手动触发表单校验
  await formEl.validate((valid, fields) => {
    if (valid) {
      console.log(loginForm, 'submit!')
      //注册页面
      if (formType.value) {
        userAuthentication(loginForm).then((response) => {
          if (response.data.code === 10000) {
            ElMessage.success('注册成功请登录')
            formType.value = 0
          }
        })
      } else {
        //登录页面
        userLogin(loginForm).then((response) => {
          if (response.data.code === 10000) {
            ElMessage.success('登录成功')
            console.log('完整响应:', response)
            // console.log('业务数据:', response.data)
            //将token和用户信息缓存到浏览器
            localStorage.setItem('pz_token', response.data.data.token)
            localStorage.setItem('pz_userInfo', JSON.stringify(response.data.data.userInfo))
            menuPermission().then((response) => {
              store.commit('dynamicMenu', response.data.data)
              // console.log("res",response.data.data)
              // router.push('/')
              console.log("routerList",routerList.value)
              //ref转
              toRaw(routerList.value).forEach((item) => {
                router.addRoute("main",item)
                // console.log(item)
              })
              window.location.reload()
            }).catch((error) => {
              console.log("err",error)
            })
          }
        })
      }
    } else {
      console.log('error submit!', fields)
    }
  })
}
</script>

<style lang="less" scoped>
:deep(.el-card__header) {
  padding: 0;
}

.login-container {
  height: 100%;

  .card-header {
    background-color: #899fe1;

    img {
      width: 430px;
    }
  }

  .jump-link {
    text-align: right;
    margin-bottom: 10px;
  }
}
</style>
