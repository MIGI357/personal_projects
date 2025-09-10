const loaclData = localStorage.getItem("pz_admin")

const state = loaclData ? loaclData.menu : {
  isCollapsed: false,
  selectMenu: [],
  routerList: [],
  menuActive:"1-1",
}

const mutations = {
  collapseMenu(state) {
    state.isCollapsed = !state.isCollapsed
  },
  addMenu(state, payload) {
    //去重
    if (state.selectMenu.findIndex((item) => item.path === payload.path) === -1) {
      state.selectMenu.push(payload)
    }
  },
  closeMenu(state, payload) {
    //找到点击数据的索引
    const index = state.selectMenu.findIndex((val) => val.name === payload.name)
    state.selectMenu.splice(index, 1)
  },
  dynamicMenu(state, payload) {
    //console.log("payload",payload)
    // 通过glob导入文件
    const modules = import.meta.glob('../views/**/**/*.vue')
    console.log('modules', modules)

    function routerSet(router) {
      router.forEach((item) => {
        //判断没有子菜单，拼接路由数据
        if (!item.children || item.children.length === 0) {
          const dirPath = item.meta.path
          const fileName = dirPath.split('/').filter(Boolean).pop()
          const url = `../views${dirPath}/${fileName}.vue`
          // console.log('url', url)
          item.component = modules[url] // 注意这里是 component
        } else {
          routerSet(item.children)
        }
      })
    }

    routerSet(payload)
    //拿到完整的路由数据
    state.routerList = payload
  },
  updateMenuActive(state, payload) {
    state.menuActive = payload
  }
}

export default {
  state,
  mutations,
}
