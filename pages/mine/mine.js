// pages/mine/mine.js
const app = getApp()
const { statsApi, stockApi, categoryApi } = require('../../utils/api.js')
const { showConfirm, showToast, showLoading, hideLoading } = require('../../utils/util.js')

Page({
  data: {
    userInfo: {},
    stats: {
      totalGoodsCount: 0,
      totalStock: 0,
      todayRecords: 0
    }
  },

  onLoad() {
    this.checkLogin()
  },

  onShow() {
    if (app.globalData.isLoggedIn) {
      this.setData({
        userInfo: app.globalData.userInfo || {}
      })
      this.loadStats()
    }
  },

  // 检查登录状态
  checkLogin() {
    if (!app.globalData.isLoggedIn) {
      wx.redirectTo({
        url: '/pages/login/login'
      })
    }
  },

  // 加载统计数据
  async loadStats() {
    try {
      // 获取库存统计
      const statsRes = await statsApi.getStockStats({ type: 'all' })
      if (statsRes.success) {
        this.setData({
          'stats.totalGoodsCount': statsRes.data.totalGoodsCount,
          'stats.totalStock': statsRes.data.totalStock
        })
      }

      // 获取今日出入库记录数
      const today = new Date().toISOString().split('T')[0]
      const inRes = await stockApi.getRecords({ type: 'in', page: 1, pageSize: 1 })
      const outRes = await stockApi.getRecords({ type: 'out', page: 1, pageSize: 1 })
      
      if (inRes.success && outRes.success) {
        this.setData({
          'stats.todayRecords': inRes.data.total + outRes.data.total
        })
      }
    } catch (error) {
      console.error('加载统计数据失败：', error)
    }
  },

  // 导航到库存统计
  navigateToStatistics() {
    wx.navigateTo({
      url: '/pages/statistics/statistics'
    })
  },

  // 导航到货物管理
  navigateToGoods() {
    wx.switchTab({
      url: '/pages/goods/goods'
    })
  },

  // 导航到入库记录
  navigateToInStock() {
    wx.switchTab({
      url: '/pages/inStock/inStock'
    })
  },

  // 导航到出库记录
  navigateToOutStock() {
    wx.switchTab({
      url: '/pages/outStock/outStock'
    })
  },

  // 退出登录
  async handleLogout() {
    const confirmed = await showConfirm('确定要退出登录吗？')
    if (confirmed) {
      app.logout()
    }
  },

  // 初始化设备种类
  async handleInitCategories() {
    const confirmed = await showConfirm('确定要初始化设备种类吗？这将清空现有数据。')
    if (!confirmed) return

    showLoading('初始化中...')

    try {
      const res = await categoryApi.init()
      hideLoading()

      if (res.success) {
        showToast(`初始化成功，共添加 ${res.data.count} 个设备种类`, 'success')
      } else {
        showToast(res.message || '初始化失败', 'error')
      }
    } catch (error) {
      hideLoading()
      console.error('初始化设备种类失败：', error)
      showToast('初始化失败，请重试', 'error')
    }
  }
})
