<template>
  <div class="header-container">
    <div class="header-left flex-box">
      <el-icon class="icon" size="20" @click="store.commit('collapseMenu')">
        <Fold />
      </el-icon>
      <ul class="flex-box">
        <li
          v-for="(item, index) in selectMenu"
          :key="item.path"
          class="flex-box tab"
          :class="{ selected: route.path === item.path }"
        >
          <el-icon size="12">
            <component :is="item.icon"></component>
          </el-icon>
          <router-link class="text" :to="{ path: item.path }">
            {{ item.name }}
          </router-link>
          <el-icon class="close" size="12" @click="closeTab(item, index)">
            <close />
          </el-icon>
        </li>
      </ul>
    </div>
    <div class="header-right">
      <el-dropdown @command="handleCommand">
        <span class="el-dropdown-link flex-box">
          <el-avatar :src="userInfo.avatar" />
          <p class="user-name">{{ userInfo.name }}</p>
          <el-icon class="el-icon--right">
            <arrow-down />
          </el-icon>
        </span>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="cancel">退出</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useStore } from 'vuex'
import { Close } from '@element-plus/icons-vue'
import { useRoute, useRouter } from 'vue-router' //可以拿到当前url路径

const route = useRoute()
const router = useRouter()

const store = useStore()

//用户数据
const userInfo = JSON.parse(localStorage.getItem("pz_userInfo"))

const selectMenu = computed(() => store.state.menu.selectMenu)
//点击关闭tag
const closeTab = (item, index) => {
  store.commit('closeMenu', item)
  //删除非当前页tag
  if (item.path !== route.path) {
    return
  }
  const selectMenuData = selectMenu.value
  //删除的是最后一项
  if (index === selectMenuData.length) {
    //如果只有一个tag
    if (selectMenuData.length === 0) {
      router.push('/')
    } else {
      router.push({
        path: selectMenuData[index - 1].path,
      })
    }
  } else {
    router.push({
      path: selectMenuData[index].path,
    })
  }
}

//下拉菜单事件

const handleCommand = (command) => {
  if (command === 'cancel') {
    //退出账号
    localStorage.removeItem('pz_token')
    localStorage.removeItem('pz_userInfo')
    localStorage.removeItem('pz_admin')
    //跳转首页
    window.location.href = window.location.origin
  }
}
</script>

<style scoped lang="less">
.flex-box {
  display: flex;
  align-items: center;
  height: 100%;
}

.header-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 100%;
  background-color: #fff;
  padding-right: 25px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);

  .header-left {
    height: 100%;

    .icon {
      height: 100%;
      width: 45px;
    }

    .icon:hover {
      cursor: pointer;
      background-color: #f5f5f5;
    }

    .tab {
      padding: 0 10px;
      height: 100%;

      .text {
        display: flex;
        align-items: center;
        margin: 0 5px;
      }

      .close {
        visibility: hidden;
      }

      &.selected {
        a {
          color: #409eff;
        }

        i {
          color: #409eff;
        }

        background-color: #f5f5f5;
      }
    }

    .tab:hover {
      background-color: #f5f5f5;

      .close {
        visibility: visible;
        cursor: pointer;
      }
    }
  }

  .header-right {
    .uesr-name {
      margin-left: 5px;
    }
  }

  a {
    height: 100%;
    color: #333333;
    font-size: 15px;
  }
}
</style>
