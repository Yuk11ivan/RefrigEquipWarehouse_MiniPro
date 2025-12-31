// pages/statistics/statistics.js
const app = getApp()
const { statsApi, categoryApi } = require('../../utils/api.js')
const { showLoading, hideLoading, showToast } = require('../../utils/util.js')

Page({
  data: {
    totalStock: 0,
    totalGoodsCount: 0,
    currentFilter: 'all',
    currentTab: 'overview', // 当前标签页
    pieData: [],
    barData: [],
    subCategoryPieData: [],
    subCategoryBarData: [],
    rankingList: [],
    categories: [], // 所有分类（一级和二级）
    systemCategoryList: [], // 一级分类（系统分类）
    loading: false
  },

  onLoad() {
    this.checkLogin()
    this.loadCategories()
  },

  onShow() {
    if (app.globalData.isLoggedIn) {
      this.loadStatsData()
    }
  },

  // 加载设备种类列表
  async loadCategories() {
    console.log('开始加载设备种类列表...')
    try {
      const res = await categoryApi.getList()
      console.log('加载设备种类结果：', res)

      if (res.success) {
        console.log('设备种类数据：', res.data)
        console.log('设备种类数量：', res.data.length)

        // 分离系统分类（一级分类）
        const systemCategoryList = res.data.filter(item => item.level === 1 || item.type === 'system')
        console.log('系统分类列表：', systemCategoryList)

        this.setData({
          categoryList: res.data,
          systemCategoryList: systemCategoryList
        })
      } else {
        console.error('加载设备种类失败：', res.message)
        showToast(res.message || '加载设备种类失败', 'error')
      }
    } catch (error) {
      console.error('加载设备种类失败：', error)
      showToast('加载设备种类失败，请重试', 'error')
    }
  },

  onPullDownRefresh() {
    this.loadStatsData().then(() => {
      wx.stopPullDownRefresh()
    })
  },

  onReady() {
    // 在页面渲染完成后绘制图表
    this.drawCharts()
  },

  // 绘制图表
  drawCharts() {
    const { currentTab, pieData, barData, subCategoryPieData, subCategoryBarData } = this.data

    // 增加延迟确保canvas已经渲染完成
    setTimeout(() => {
      // 总览和一级分类标签页
      if (currentTab === 'overview' || currentTab === 'level1') {
        if (pieData.length > 0) {
          this.drawPieChart(currentTab)
        }
        if (barData.length > 0) {
          this.drawBarChart(currentTab)
        }
      }
      // 二级分类标签页
      if (currentTab === 'level2') {
        if (subCategoryPieData.length > 0) {
          this.drawSubCategoryPieChart()
        }
        if (subCategoryBarData.length > 0) {
          this.drawSubCategoryBarChart()
        }
      }
    }, 300)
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
  async loadStatsData() {
    if (this.data.loading) return

    this.setData({ loading: true })
    showLoading('加载中...')

    try {
      const res = await statsApi.getStockStats({
        type: this.data.currentFilter
      })

      hideLoading()
      if (res.success) {
        this.setData({
          totalStock: res.data.totalStock,
          totalGoodsCount: res.data.totalGoodsCount,
          pieData: res.data.pieData,
          barData: res.data.barData,
          subCategoryPieData: res.data.subCategoryPieData || [],
          subCategoryBarData: res.data.subCategoryBarData || [],
          rankingList: res.data.goodsList,
          categoryList: res.data.categories || []
        })

        // 绘制图表
        this.drawCharts()
      } else {
        showToast(res.message || '加载失败', 'error')
      }
    } catch (error) {
      hideLoading()
      console.error('加载统计数据失败：', error)
      showToast('加载失败，请重试', 'error')
    } finally {
      this.setData({ loading: false })
    }
  },

  // 切换筛选
  handleFilterChange(e) {
    const filter = e.currentTarget.dataset.filter
    if (filter === this.data.currentFilter) return

    this.setData({
      currentFilter: filter,
      pieData: [],
      barData: [],
      rankingList: []
    }, () => {
      this.loadStatsData()
    })
  },

  // 切换标签页
  handleTabChange(e) {
    const tab = e.currentTarget.dataset.tab
    if (tab === this.data.currentTab) return

    this.setData({
      currentTab: tab
    })

    // 切换标签后重新绘制图表（增加延迟确保canvas已渲染）
    setTimeout(() => {
      if (tab === 'overview' || tab === 'level1') {
        this.drawPieChart(tab)
        this.drawBarChart(tab)
      } else if (tab === 'level2') {
        this.drawSubCategoryPieChart()
        this.drawSubCategoryBarChart()
      }
    }, 300)
  },

  // 绘制饼图
  drawPieChart(tab = 'overview') {
    const canvasId = tab === 'level1' ? '#level1PieChart' : '#overviewPieChart'
    const query = wx.createSelectorQuery()
    query.select(canvasId)
      .fields({ node: true, size: true })
      .exec((res) => {
        if (!res || !res[0]) return

        const canvas = res[0].node
        const ctx = canvas.getContext('2d')
        const dpr = wx.getSystemInfoSync().pixelRatio

        canvas.width = res[0].width * dpr
        canvas.height = res[0].height * dpr
        ctx.scale(dpr, dpr)

        const data = this.data.pieData
        if (!data || data.length === 0) return

        const width = res[0].width
        const height = res[0].height
        const centerX = width / 2
        const centerY = height / 2
        const radius = Math.min(width, height) / 2 - 50 // 增加边距，为标签留空间

        const total = data.reduce((sum, item) => sum + item.value, 0)
        let startAngle = 0

        // 商务风配色
        const colors = ['#1E40AF', '#3B82F6', '#60A5FA', '#93C5FD', '#BFDBFE']

        // 存储每个扇形的信息，用于后续绘制标签
        const slices = []

        data.forEach((item, index) => {
          const sliceAngle = (item.value / total) * 2 * Math.PI
          const endAngle = startAngle + sliceAngle
          const midAngle = startAngle + sliceAngle / 2 // 扇形中间角度

          // 绘制扇形
          ctx.beginPath()
          ctx.moveTo(centerX, centerY)
          ctx.arc(centerX, centerY, radius, startAngle, endAngle)
          ctx.closePath()

          ctx.fillStyle = colors[index % colors.length]
          ctx.fill()

          // 存储扇形信息
          slices.push({
            midAngle,
            percentage: Math.round((item.value / total) * 100),
            value: item.value,
            name: item.name,
            color: colors[index % colors.length]
          })

          startAngle = endAngle
        })

        // 绘制标签
        ctx.font = '24rpx Arial'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'

        slices.forEach(slice => {
          const labelRadius = radius + 35 // 标签距离圆心的距离
          const labelX = centerX + Math.cos(slice.midAngle) * labelRadius
          const labelY = centerY + Math.sin(slice.midAngle) * labelRadius

          // 绘制连接线
          const lineStartRadius = radius
          const lineMidRadius = radius + 15
          const lineEndRadius = radius + 28

          const lineStartX = centerX + Math.cos(slice.midAngle) * lineStartRadius
          const lineStartY = centerY + Math.sin(slice.midAngle) * lineStartRadius

          const lineMidX = centerX + Math.cos(slice.midAngle) * lineMidRadius
          const lineMidY = centerY + Math.sin(slice.midAngle) * lineMidRadius

          const lineEndX = centerX + Math.cos(slice.midAngle) * lineEndRadius
          const lineEndY = centerY + Math.sin(slice.midAngle) * lineEndRadius

          ctx.beginPath()
          ctx.moveTo(lineStartX, lineStartY)
          ctx.lineTo(lineMidX, lineMidY)
          ctx.lineTo(lineEndX, lineEndY)
          ctx.strokeStyle = slice.color
          ctx.lineWidth = 2
          ctx.stroke()

          // 绘制标签背景圆点
          ctx.beginPath()
          ctx.arc(lineEndX, lineEndY, 4, 0, 2 * Math.PI)
          ctx.fillStyle = slice.color
          ctx.fill()

          // 绘制分类名称
          ctx.fillStyle = '#333333'
          ctx.font = 'bold 22rpx Arial'
          ctx.textAlign = 'center'
          ctx.fillText(slice.name, labelX, labelY - 8)

          // 绘制数值和百分比
          ctx.fillStyle = '#666666'
          ctx.font = '20rpx Arial'
          ctx.fillText(`${slice.value} (${slice.percentage}%)`, labelX, labelY + 12)
        })
      })
  },

  // 绘制柱状图
  drawBarChart(tab = 'overview') {
    const canvasId = tab === 'level1' ? '#level1BarChart' : '#overviewBarChart'
    const query = wx.createSelectorQuery()
    query.select(canvasId)
      .fields({ node: true, size: true })
      .exec((res) => {
        if (!res || !res[0]) return

        const canvas = res[0].node
        const ctx = canvas.getContext('2d')
        const dpr = wx.getSystemInfoSync().pixelRatio

        canvas.width = res[0].width * dpr
        canvas.height = res[0].height * dpr
        ctx.scale(dpr, dpr)

        const data = this.data.barData
        if (!data || data.length === 0) return

        const width = res[0].width
        const height = res[0].height
        const padding = { top: 20, right: 20, bottom: 40, left: 60 }
        const chartWidth = width - padding.left - padding.right
        const chartHeight = height - padding.top - padding.bottom

        const maxValue = Math.max(...data.map(item => item.value))
        const barWidth = Math.min(60, chartWidth / data.length - 20)
        const barGap = (chartWidth - barWidth * data.length) / (data.length + 1)

        // 绘制柱状图
        data.forEach((item, index) => {
          const barHeight = (item.value / maxValue) * chartHeight
          const x = padding.left + barGap + index * (barWidth + barGap)
          const y = padding.top + chartHeight - barHeight

          // 绘制柱子
          const gradient = ctx.createLinearGradient(x, y, x, y + barHeight)
          gradient.addColorStop(0, '#1E40AF')
          gradient.addColorStop(1, '#60A5FA')

          ctx.fillStyle = gradient
          ctx.fillRect(x, y, barWidth, barHeight)

          // 绘制数值
          ctx.fillStyle = '#1E40AF'
          ctx.font = '20rpx Arial'
          ctx.textAlign = 'center'
          ctx.fillText(item.value, x + barWidth / 2, y - 8)

          // 绘制标签
          ctx.fillStyle = '#666666'
          ctx.font = '20rpx Arial'
          ctx.textAlign = 'center'
          const name = item.name.length > 4 ? item.name.substring(0, 4) + '...' : item.name
          ctx.fillText(name, x + barWidth / 2, padding.top + chartHeight + 20)
        })
      })
  },

  // 绘制二级分类饼图
  drawSubCategoryPieChart() {
    const query = wx.createSelectorQuery()
    query.select('#subCategoryPieChart')
      .fields({ node: true, size: true })
      .exec((res) => {
        if (!res || !res[0]) return

        const canvas = res[0].node
        const ctx = canvas.getContext('2d')
        const dpr = wx.getSystemInfoSync().pixelRatio

        canvas.width = res[0].width * dpr
        canvas.height = res[0].height * dpr
        ctx.scale(dpr, dpr)

        const data = this.data.subCategoryPieData
        if (!data || data.length === 0) return

        const width = res[0].width
        const height = res[0].height
        const centerX = width / 2
        const centerY = height / 2
        const radius = Math.min(width, height) / 2 - 50

        const total = data.reduce((sum, item) => sum + item.value, 0)
        let startAngle = 0

        // 商务风配色
        const colors = ['#10B981', '#34D399', '#6EE7B7', '#A7F3D0', '#D1FAE5', '#059669']

        const slices = []

        data.forEach((item, index) => {
          const sliceAngle = (item.value / total) * 2 * Math.PI
          const endAngle = startAngle + sliceAngle
          const midAngle = startAngle + sliceAngle / 2

          ctx.beginPath()
          ctx.moveTo(centerX, centerY)
          ctx.arc(centerX, centerY, radius, startAngle, endAngle)
          ctx.closePath()

          ctx.fillStyle = colors[index % colors.length]
          ctx.fill()

          slices.push({
            midAngle,
            percentage: Math.round((item.value / total) * 100),
            value: item.value,
            name: item.name,
            parentName: item.parentName,
            color: colors[index % colors.length]
          })

          startAngle = endAngle
        })

        // 绘制标签
        ctx.font = '24rpx Arial'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'

        slices.forEach(slice => {
          const labelRadius = radius + 35
          const labelX = centerX + Math.cos(slice.midAngle) * labelRadius
          const labelY = centerY + Math.sin(slice.midAngle) * labelRadius

          const lineStartRadius = radius
          const lineMidRadius = radius + 15
          const lineEndRadius = radius + 28

          const lineStartX = centerX + Math.cos(slice.midAngle) * lineStartRadius
          const lineStartY = centerY + Math.sin(slice.midAngle) * lineStartRadius
          const lineMidX = centerX + Math.cos(slice.midAngle) * lineMidRadius
          const lineMidY = centerY + Math.sin(slice.midAngle) * lineMidRadius
          const lineEndX = centerX + Math.cos(slice.midAngle) * lineEndRadius
          const lineEndY = centerY + Math.sin(slice.midAngle) * lineEndRadius

          ctx.beginPath()
          ctx.moveTo(lineStartX, lineStartY)
          ctx.lineTo(lineMidX, lineMidY)
          ctx.lineTo(lineEndX, lineEndY)
          ctx.strokeStyle = slice.color
          ctx.lineWidth = 2
          ctx.stroke()

          ctx.beginPath()
          ctx.arc(lineEndX, lineEndY, 4, 0, 2 * Math.PI)
          ctx.fillStyle = slice.color
          ctx.fill()

          ctx.fillStyle = '#333333'
          ctx.font = 'bold 22rpx Arial'
          ctx.textAlign = 'center'
          ctx.fillText(slice.name, labelX, labelY - 8)

          ctx.fillStyle = '#666666'
          ctx.font = '20rpx Arial'
          ctx.fillText(`${slice.value} (${slice.percentage}%)`, labelX, labelY + 12)

          // 绘制父分类名称（如果有）
          if (slice.parentName) {
            ctx.fillStyle = '#999999'
            ctx.font = '18rpx Arial'
            ctx.fillText(slice.parentName, labelX, labelY + 28)
          }
        })
      })
  },

  // 绘制二级分类柱状图
  drawSubCategoryBarChart() {
    const query = wx.createSelectorQuery()
    query.select('#subCategoryBarChart')
      .fields({ node: true, size: true })
      .exec((res) => {
        if (!res || !res[0]) return

        const canvas = res[0].node
        const ctx = canvas.getContext('2d')
        const dpr = wx.getSystemInfoSync().pixelRatio

        canvas.width = res[0].width * dpr
        canvas.height = res[0].height * dpr
        ctx.scale(dpr, dpr)

        const data = this.data.subCategoryBarData
        if (!data || data.length === 0) return

        const width = res[0].width
        const height = res[0].height
        const padding = { top: 20, right: 20, bottom: 60, left: 60 }
        const chartWidth = width - padding.left - padding.right
        const chartHeight = height - padding.top - padding.bottom

        const maxValue = Math.max(...data.map(item => item.value))
        const barWidth = Math.min(60, chartWidth / data.length - 20)
        const barGap = (chartWidth - barWidth * data.length) / (data.length + 1)

        data.forEach((item, index) => {
          const barHeight = (item.value / maxValue) * chartHeight
          const x = padding.left + barGap + index * (barWidth + barGap)
          const y = padding.top + chartHeight - barHeight

          const gradient = ctx.createLinearGradient(x, y, x, y + barHeight)
          gradient.addColorStop(0, '#10B981')
          gradient.addColorStop(1, '#34D399')

          ctx.fillStyle = gradient
          ctx.fillRect(x, y, barWidth, barHeight)

          ctx.fillStyle = '#10B981'
          ctx.font = '20rpx Arial'
          ctx.textAlign = 'center'
          ctx.fillText(item.value, x + barWidth / 2, y - 8)

          ctx.fillStyle = '#666666'
          ctx.font = '20rpx Arial'
          ctx.textAlign = 'center'
          const name = item.name.length > 4 ? item.name.substring(0, 4) + '...' : item.name
          ctx.fillText(name, x + barWidth / 2, padding.top + chartHeight + 20)

          // 绘制父分类名称（如果有）
          if (item.parentName) {
            ctx.fillStyle = '#999999'
            ctx.font = '16rpx Arial'
            ctx.fillText(item.parentName, x + barWidth / 2, padding.top + chartHeight + 38)
          }
        })
      })
  }
})
