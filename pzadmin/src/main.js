import './style.css'
import { createApp, toRaw } from 'vue'
import App from './App.vue'
import router from './router'
import store from './store'


//刷新后的动态路由添加
const localData = localStorage.getItem("pz_admin")
if(localData) {
  store.commit('dynamicMenu', JSON.parse(localData).menu.routerList)
  store.state.menu.routerList.forEach((item)=>{
    router.addRoute("main",item)
  })
}else{

}

router.beforeEach((to, from) => {
  const token = localStorage.getItem('pz_token')
  //非登录页面token不存在时跳转login
  if (!token && to.path !== '/login') {
    return { path: '/login' }
  }else if(token && to.path === '/login'){
    return { path: '/' }
  }else {
    return true
  }
})

import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import 'element-plus/theme-chalk/el-message.css'
import PanelHead from '@/components/PanelHead.vue'

const app = createApp(App)

app.use(router)
app.use(store)

app.component('PanelHead', PanelHead)

for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}
app.mount('#app')
