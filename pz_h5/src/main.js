import { createApp } from 'vue'
import App from './App.vue'
import 'vant/lib/index.css'
import 'vant/es/notify/style'
import router from './router'
import api from './api'

const app = createApp(App)

app.use(router)
//在实例上绑定属性
app.config.globalProperties.$api = api


router.beforeEach((to, from) => {
  const token = localStorage.getItem('h5_token')
  //非登录页面token不存在时跳转login
  if (!token && to.path !== '/login') {
    return { path: '/login' }
  }else if(token && to.path === '/login'){
    return { path: '/' }
  }else {
    return true
  }
})

app.mount('#app')
