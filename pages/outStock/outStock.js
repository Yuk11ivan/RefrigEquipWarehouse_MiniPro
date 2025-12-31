// pages/outStock/outStock.js
const app = getApp()
const { goodsApi, stockApi } = require('../../utils/api.js')
const { getCurrentDate, showLoading, hideLoading, showToast } = require('../../utils/util.js')

Page({
  data: {
    activeTab: 'operate',
    goodsOptions: [],
    selectedGoodsIndex: 0,
    selectedGoods: null,
    selectedGoodsId: '',
    stockNum: 1,
    stockDate: '',
    remark: '',
    submitting: false,
    recordList: [],
    recordPage: 1,
    recordPageSize: 20,
    hasMoreRecords: false,
    loadingRecords: false,
    // picker 相关
    goodsPickerVisible: false,
    goodsPickerValue: [],
    datePickerVisible: false
  },

  onLoad() {
    this.setData({
      stockDate: getCurrentDate()
    })
    this.checkLogin()
  },

  onShow() {
    if (app.globalData.isLoggedIn) {
      this.loadGoodsList()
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

  // 加载货物列表
  async loadGoodsList() {
    console.log('开始加载出库货物列表...')
    try {
      const res = await goodsApi.getList({
        page: 1,
        pageSize: 100
      })

      console.log('加载出库货物列表结果：', res)

      if (res.success) {
        console.log('goodsOptions:', res.data.list)
        console.log('goodsOptions 数量:', res.data.list.length)

        if (res.data.list && res.data.list.length > 0) {
          const firstGoods = res.data.list[0]
          console.log('第一个货物数据：', firstGoods)
          console.log('第一个货物 goodsId：', firstGoods.goodsId)
          console.log('第一个货物 name：', firstGoods.name)
          console.log('第一个货物 stock：', firstGoods.stock)
          console.log('第一个货物 unit：', firstGoods.unit)

          this.setData({
            goodsOptions: res.data.list,
            selectedGoodsIndex: 0,
            selectedGoods: firstGoods,
            selectedGoodsId: firstGoods.goodsId
          }, () => {
            console.log('加载后 selectedGoods:', this.data.selectedGoods)
            console.log('加载后 selectedGoodsId:', this.data.selectedGoodsId)
          })
        } else {
          this.setData({
            goodsOptions: [],
            selectedGoodsIndex: 0,
            selectedGoods: null,
            selectedGoodsId: ''
          })
        }
      } else {
        console.error('加载货物列表失败：', res.message)
        this.setData({
          goodsOptions: [],
          selectedGoodsIndex: 0,
          selectedGoods: null
        })
      }
    } catch (error) {
      console.error('加载货物列表失败：', error)
      this.setData({
        goodsOptions: [],
        selectedGoodsIndex: 0,
        selectedGoods: null
      })
    }
  },

  // 切换Tab
  handleTabChange(e) {
    this.setData({
      activeTab: e.detail.value
    })
    if (e.detail.value === 'record') {
      this.loadRecords()
    }
  },

  // 确认选择货物
  handleGoodsConfirm(e) {
    console.log('===== 出库 - 确认选择货物事件 =====')
    console.log('完整事件对象：', JSON.stringify(e))
    console.log('事件详情：', JSON.stringify(e.detail))
    console.log('e.detail.value:', e.detail.value)
    console.log('e.detail.label:', e.detail.label)

    // 兼容不同的数据结构
    let selectedValue = ''
    let selectedLabel = ''

    if (Array.isArray(e.detail.value) && e.detail.value.length > 0) {
      selectedValue = e.detail.value[0]
      console.log('selectedValue (数组):', selectedValue)
    } else {
      selectedValue = e.detail.value
      console.log('selectedValue (直接):', selectedValue)
    }

    if (Array.isArray(e.detail.label) && e.detail.label.length > 0) {
      selectedLabel = e.detail.label[0]
      console.log('selectedLabel (数组):', selectedLabel)
    } else {
      selectedLabel = e.detail.label
      console.log('selectedLabel (直接):', selectedLabel)
    }

    console.log('最终选中的值：', selectedValue)
    console.log('最终选中的标签：', selectedLabel)

    // 通过名称匹配货物（优先使用 label）
    const selectedName = selectedLabel || selectedValue
    console.log('查找货物名称：', selectedName)

    // 打印所有货物用于调试
    console.log('===== 所有货物列表 =====')
    this.data.goodsOptions.forEach((item, index) => {
      console.log(`  [${index}] name: "${item.name}", stock: ${item.stock}, unit: ${item.unit}`)
    })
    console.log('货物总数：', this.data.goodsOptions.length)

    // 通过名称匹配
    const selectedGoods = this.data.goodsOptions.find(item => item.name === selectedName)
    const selectedGoodsIndex = this.data.goodsOptions.findIndex(item => item.name === selectedName)

    console.log('找到的 selectedGoodsIndex：', selectedGoodsIndex)
    console.log('找到的 selectedGoods：', selectedGoods)

    if (selectedGoods) {
      console.log('===== 设置选中货物 =====')
      console.log('即将设置 selectedGoods.name：', selectedGoods.name)
      console.log('即将设置 selectedGoods.stock：', selectedGoods.stock)
      this.setData({
        selectedGoodsIndex: selectedGoodsIndex,
        selectedGoods: selectedGoods,
        selectedGoodsId: selectedGoods.goodsId || '',
        goodsPickerVisible: false
      }, () => {
        console.log('setData 完成')
        console.log('更新后的 selectedGoods：', this.data.selectedGoods)
        console.log('更新后的 selectedGoods.name：', this.data.selectedGoods?.name)
        console.log('更新后的 selectedGoods.stock：', this.data.selectedGoods?.stock)
      })
    } else {
      console.warn('===== 未找到货物 =====')
      console.warn('selectedName:', selectedName)
      console.warn('selectedName 类型:', typeof selectedName)
      console.warn('selectedName 长度:', selectedName?.length)
      showToast('未找到该货物', 'error')
      this.setData({
        goodsPickerVisible: false
      })
    }
  },

  // 显示货物 picker
  showGoodsPicker() {
    console.log('显示货物 picker')
    console.log('goodsOptions:', this.data.goodsOptions)
    console.log('goodsOptions length:', this.data.goodsOptions.length)
    console.log('当前 selectedGoods:', this.data.selectedGoods)

    if (this.data.goodsOptions.length === 0) {
      showToast('暂无货物数据', 'none')
      return
    }

    // 设置 picker 的初始值为当前选中的货物名称
    const value = this.data.selectedGoods && this.data.selectedGoods.name ? [this.data.selectedGoods.name] : []
    console.log('设置 picker value:', value)

    this.setData({
      goodsPickerValue: value,
      goodsPickerVisible: true
    })
  },

  // 关闭货物 picker
  handleGoodsPickerClose() {
    this.setData({
      goodsPickerVisible: false
    })
  },

  // 数量变化
  handleStockNumChange(e) {
    console.log('出库 - 数量变化：', e.detail.value)
    this.setData({
      stockNum: e.detail.value
    })
  },

  // 日期变化
  handleDateChange(e) {
    console.log('===== 出库 - 日期变化 =====')
    console.log('事件对象：', e)
    console.log('选择的日期：', e.detail.value)
    this.setData({
      stockDate: e.detail.value
    })
  },

  // 日期确认
  handleDateConfirm(e) {
    console.log('===== 出库 - 日期确认 =====')
    console.log('事件对象：', e)
    console.log('选择的日期：', e.detail.value)

    this.setData({
      stockDate: e.detail.value,
      datePickerVisible: false
    })
  },

  // 显示日期 picker
  showDatePicker() {
    console.log('显示日期 picker')
    this.setData({
      datePickerVisible: true
    })
  },

  // 关闭日期 picker
  handleDatePickerClose() {
    this.setData({
      datePickerVisible: false
    })
  },

  // 备注变化
  handleRemarkChange(e) {
    this.setData({
      remark: e.detail.value
    })
  },

  // 确认出库
  async handleOutStock() {
    if (!this.data.selectedGoods) {
      showToast('请选择货物', 'error')
      return
    }
    if (this.data.stockNum <= 0) {
      showToast('请输入出库数量', 'error')
      return
    }
    if (this.data.stockNum > this.data.selectedGoods.stock) {
      showToast(`库存不足，当前库存${this.data.selectedGoods.stock}${this.data.selectedGoods.unit}`, 'error')
      return
    }

    this.setData({ submitting: true })
    showLoading('出库中...')

    try {
      const res = await stockApi.out({
        goodsId: this.data.selectedGoods.goodsId,
        num: this.data.stockNum,
        date: this.data.stockDate,
        remark: this.data.remark,
        operator: app.globalData.userInfo?.nickName || '管理员'
      })

      hideLoading()
      if (res.success) {
        showToast('出库成功', 'success')
        // 重置表单
        this.setData({
          stockNum: 1,
          remark: ''
        })
        // 刷新货物列表
        this.loadGoodsList()
      } else {
        showToast(res.message || '出库失败', 'error')
      }
    } catch (error) {
      hideLoading()
      console.error('出库失败：', error)
      showToast('出库失败，请重试', 'error')
    } finally {
      this.setData({ submitting: false })
    }
  },

  // 加载出库记录
  async loadRecords() {
    if (this.data.loadingRecords) return

    this.setData({ loadingRecords: true })
    showLoading('加载中...')

    try {
      const res = await stockApi.getRecords({
        type: 'out',
        page: this.data.recordPage,
        pageSize: this.data.recordPageSize
      })

      hideLoading()
      if (res.success) {
        const newList = this.data.recordPage === 1 ? res.data.list : [...this.data.recordList, ...res.data.list]
        this.setData({
          recordList: newList,
          hasMoreRecords: res.data.page < res.data.totalPages
        })
      } else {
        showToast(res.message || '加载失败', 'error')
      }
    } catch (error) {
      hideLoading()
      console.error('加载出库记录失败：', error)
      showToast('加载失败，请重试', 'error')
    } finally {
      this.setData({ loadingRecords: false })
    }
  },

  // 加载更多记录
  loadMoreRecords() {
    if (!this.data.hasMoreRecords || this.data.loadingRecords) return
    this.setData({
      recordPage: this.data.recordPage + 1
    }, () => {
      this.loadRecords()
    })
  }
})
