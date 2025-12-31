// pages/index/index.js
const app = getApp()
const { statsApi } = require('../../utils/api.js')
const { showLoading, hideLoading, showToast } = require('../../utils/util.js')

Page({
  data: {
    totalStock: 0,
    totalGoodsCount: 0,
    goodsList: [],
    loading: false
  },

  onLoad() {
    this.checkLogin()
  },

  onShow() {
    if (app.globalData.isLoggedIn) {
      this.loadStockData()
    }
  },

  onPullDownRefresh() {
    this.loadStockData().then(() => {
      wx.stopPullDownRefresh()
    })
  },

  // 检查登录状态
  checkLogin() {
    if (!app.globalData.isLoggedIn) {
      wx.redirectTo({
        url: '/pages/login/login'
      })
    }
  },

  // 加载库存数据
  async loadStockData() {
    if (this.data.loading) return

    this.setData({ loading: true })
    showLoading('加载中...')

    try {
      const res = await statsApi.getStockStats({ type: 'all' })
      
      if (res.success) {
        this.setData({
          totalStock: res.data.totalStock,
          totalGoodsCount: res.data.totalGoodsCount,
          goodsList: res.data.goodsList
        })
      } else {
        showToast(res.message || '加载失败', 'error')
      }
    } catch (error) {
      console.error('加载库存数据失败：', error)
      showToast('加载失败，请重试', 'error')
    } finally {
      hideLoading()
      this.setData({ loading: false })
    }
  },

  // 刷新数据
  refreshData() {
    this.loadStockData()
  },

  // 查看货物详情
  showGoodsDetail(e) {
    const goods = e.currentTarget.dataset.goods
    wx.showModal({
      title: goods.name,
      content: `编号: ${goods.goodsId}\n规格: ${goods.spec || '-'}\n单位: ${goods.unit}\n库存: ${goods.stock} ${goods.unit}`,
      showCancel: false
    })
  },

  // 导航到货物管理
  navigateToGoods() {
    wx.switchTab({
      url: '/pages/goods/goods'
    })
  },

  // 导航到入库
  navigateToInStock() {
    wx.switchTab({
      url: '/pages/inStock/inStock'
    })
  },

  // 导航到出库
  navigateToOutStock() {
    wx.switchTab({
      url: '/pages/outStock/outStock'
    })
  },

  // 导航到库存统计
  navigateToStatistics() {
    wx.navigateTo({
      url: '/pages/statistics/statistics'
    })
  }
})
