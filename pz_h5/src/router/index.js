import { createRouter, createWebHashHistory } from 'vue-router'

import Layout from '../pages/Main.vue'
import Home from '../pages/home/home.vue'
import Order from '../pages/order/order.vue'
import User from '../pages/user/user.vue'
import Login from '../pages/login/login.vue'
import CreateOrder from '../pages/createOrder/createOrder.vue'
import Datail from '../pages/detail/datail.vue'

const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      component: Layout,
      redirect: '/home',
      children: [
        {
          path: 'home',
          meta: {
            icon: 'home-o',
            name: '首页',
          },
          component: Home,
        },
        {
          path: 'order',
          meta: {
            icon: 'orders-o',
            name: '订单',
          },
          component: Order,
        },
        {
          path: 'user',
          meta: {
            icon: 'user-circle-o',
            name: '我的',
          },
          component: User,
        },
      ],
    },
    {
      path: '/login',
      name: 'login',
      component: Login,
    },
    {
      path: '/CreateOrder',
      name: 'CreateOrder',
      component: CreateOrder,
    },
    {
      path: '/Detail',
      name: 'detail',
      component: Datail,
    },
  ],
})

export default router
