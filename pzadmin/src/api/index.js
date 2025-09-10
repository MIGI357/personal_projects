import request from '../utils/request.js'

//发送验证码
export const getCode = (data) => {
  return request.post('/get/code', data)
}

//注册用户，验证码验证
export const userAuthentication = (data) => {
  return request.post('/user/authentication', data)
}

//登录
export const userLogin = (data) => {
  return request.post('/login', data)
}

//权限管理列表
export const authAdmin = (params) => {
  return request.get('/auth/admin', { params })
}

//用户权限数据
export const userGetMenu = () => {
  return request.get('/user/getmenu')
}

//菜单权限修改
export const userSetMenu = (data) => {
  return request.post('/user/setmenu', data)
}

//菜单权限列表
export const menuList = (params) => {
  return request.get('/menu/list', { params })
}

//权限下拉列表
export const menuCreate = () => {
  return request.get('/menu/selectlist', )
}

//用户信息修改
export const updateUser = (data) => {
  return request.post('/update/user', data)
}

//用户菜单权限
export const menuPermission = () => {
  return request.get('/menu/permissions', )
}

//陪护师头像列表
export const photoList = () => {
  return request.get('/photo/list', )
}

//陪护师创建/companion
export const companion = (data) => {
  return request.post('/companion', data)
}

//陪护列表获取
export const companionList = (params) => {
  return request.get('/companion/list', { params })
}

//陪护删除
export const deleteCompanion = (data) => {
  return request.post('/delete/companion', data)
}

//订单列表
export const adminOrder = (params) => {
  return request.get('/admin/order', { params })
}

//服务状态完成
export const updateOrder = (data) => {
  return request.post('/update/order', data)
}

//首页
export const reportDash = () => {
  return request.get('/report')
}
