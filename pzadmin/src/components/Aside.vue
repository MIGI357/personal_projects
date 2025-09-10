<template>
  <el-menu
    :style="{width: !isCollapse ? '230px': '64px'}"
    active-text-color="#ffd04b"
    background-color="#545c64"
    class="aside-container"
    text-color="#fff"
    @open="handleOpen"
    @close="handleClose"
    :collapse="isCollapse"
    :default-active="active"
  >
    <router-link to="/">
      <p class="logo-lg">{{ !isCollapse ? '陪诊系统' : '系统' }}</p>
    </router-link>
    <TreeMenu :index="1" :menuData="menuData" />
  </el-menu>
</template>

<script setup>
import TreeMenu from '../components/TreeMenu.vue'
import { useRouter } from 'vue-router'
import { reactive, computed } from 'vue'
import { useStore } from 'vuex'

const router = useRouter()

// const menuData = reactive(router.options.routes[0].children)

const menuData = computed(() => store.state.menu.routerList)
const active = computed(() => store.state.menu.menuActive)

const store = useStore()
const isCollapse = computed(() => store.state.menu.isCollapsed)

const handleOpen = () => {}

const handleClose = () => {}
</script>

<style lang="less" scoped>
.aside-container {
  height: 100%;
  transition: width 0.3s ease;

  .logo-lg {
    font-size: 20px;
    text-align: center;
    height: 50px;
    line-height: 50px;
    color: #fff;
  }
}
</style>
