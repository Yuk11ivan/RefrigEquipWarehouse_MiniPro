// pages/goods/goods.js
const app = getApp()
const { goodsApi, categoryApi, dataApi } = require('../../utils/api.js')
const { showLoading, hideLoading, showToast, showConfirm } = require('../../utils/util.js')

Page({
  data: {
    goodsList: [],
    keyword: '',
    categoryId: '',
    categoryIndex: -1,
    selectedCategoryId: '',
    categoryList: [],
    page: 1,
    pageSize: 20,
    total: 0,
    hasMore: false,
    loading: false,
    dialogVisible: false,
    isEdit: false,
    formData: {
      name: '',
      spec: '',
      unit: '',
      stock: 0,
      categoryId: '',
      categoryIndex: -1
    },
    currentGoodsId: '',
    // 品类管理相关
    categoryDrawerVisible: false,
    categoryDialogVisible: false,
    categoryFormData: {
      name: '',
      description: '',
      order: 1,
      parentId: '',
      type: 'system'
    },
    currentCategoryId: '',
    // 系统分类列表（用于父分类选择）
    systemCategoryList: [],
    // picker 相关
    categoryPickerVisible: false,
    categoryPickerValue: [],
    formCategoryPickerVisible: false,
    formCategoryPickerValue: [],
    parentCategoryPickerVisible: false,
    parentCategoryPickerValue: []
  },

  onLoad() {
    this.checkLogin()
    this.loadCategories().then(() => {
      console.log('===== onLoad - categoryList 加载完成 =====')
      console.log('categoryList:', this.data.categoryList)
      console.log('categoryList 长度:', this.data.categoryList.length)
    })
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

  // 加载设备种类列表
  async loadCategories() {
    console.log('开始加载设备种类列表...')
    try {
      const res = await categoryApi.getList()
      console.log('加载设备种类结果：', res)

      if (res.success) {
        console.log('设备种类数据：', res.data)
        console.log('设备种类数量：', res.data.length)

        // 分离系统分类和设备组件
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

  // 加载货物列表
  async loadGoodsList() {
    if (this.data.loading) return

    this.setData({ loading: true })
    showLoading('加载中...')

    try {
      const res = await goodsApi.getList({
        keyword: this.data.keyword,
        categoryId: this.data.categoryId,
        page: this.data.page,
        pageSize: this.data.pageSize
      })

      if (res.success) {
        const newList = this.data.page === 1 ? res.data.list : [...this.data.goodsList, ...res.data.list]
        this.setData({
          goodsList: newList,
          total: res.data.total,
          hasMore: res.data.page < res.data.totalPages
        })
      } else {
        showToast(res.message || '加载失败', 'error')
      }
    } catch (error) {
      console.error('加载货物列表失败：', error)
      showToast('加载失败，请重试', 'error')
    } finally {
      hideLoading()
      this.setData({ loading: false })
    }
  },

  // 加载更多
  loadMore() {
    if (!this.data.hasMore || this.data.loading) return
    this.setData({
      page: this.data.page + 1
    }, () => {
      this.loadGoodsList()
    })
  },

  // 搜索输入
  handleSearchChange(e) {
    this.setData({
      keyword: e.detail.value
    })
  },

  // 搜索提交
  handleSearchSubmit() {
    this.setData({
      page: 1,
      goodsList: []
    }, () => {
      this.loadGoodsList()
    })
  },

  // 设备种类筛选
  handleCategoryConfirm(e) {
    console.log('===== 货物管理 - 筛选品类确认事件 =====')
    console.log('事件对象：', e)
    console.log('事件详情：', e.detail)

    const [values] = e.detail.value

    console.log('选中的品类ID：', values[0])

    const categoryId = values[0]
    const categoryIndex = this.data.categoryList.findIndex(item => item._id === categoryId)

    console.log('找到的 categoryIndex：', categoryIndex)
    console.log('选中的品类名称：', categoryIndex >= 0 ? this.data.categoryList[categoryIndex].name : '未找到')

    this.setData({
      categoryId: categoryId,
      categoryIndex: categoryIndex,
      selectedCategoryId: categoryId,
      categoryPickerVisible: false,
      page: 1,
      goodsList: []
    }, () => {
      console.log('更新后的 categoryId：', this.data.categoryId)
      console.log('更新后的 categoryIndex：', this.data.categoryIndex)
      console.log('更新后的 categoryList[categoryIndex]：', this.data.categoryList[this.data.categoryIndex])
      this.loadGoodsList()
    })
  },

  // 显示品类筛选 picker
  showCategoryPicker() {
    console.log('显示品类筛选 picker')
    console.log('categoryList:', this.data.categoryList)
    console.log('categoryList length:', this.data.categoryList.length)
    console.log('当前 categoryId:', this.data.categoryId)

    if (this.data.categoryList.length === 0) {
      showToast('暂无设备种类数据', 'none')
      return
    }

    // 设置 picker 的初始值为当前选中的 categoryId
    const value = this.data.categoryId ? [this.data.categoryId] : []
    console.log('设置 picker value:', value)

    this.setData({
      categoryPickerValue: value,
      categoryPickerVisible: true
    })
  },

  // 关闭品类筛选 picker
  handleCategoryPickerClose() {
    this.setData({
      categoryPickerVisible: false
    })
  },

  // 显示新增弹窗
  showAddDialog() {
    console.log('showAddDialog called')
    console.log('categoryList:', this.data.categoryList)
    console.log('categoryList length:', this.data.categoryList.length)

    // 先重新加载设备种类列表
    this.loadCategories().then(() => {
      console.log('重新加载后的 categoryList:', this.data.categoryList)

      // 如果设备种类为空，提示用户
      if (this.data.categoryList.length === 0) {
        showToast('请先添加设备种类', 'warning')
      }

      // 如果有设备种类，默认选择第一个
      const hasCategories = this.data.categoryList.length > 0
      const initialCategoryId = hasCategories ? this.data.categoryList[0]._id : ''
      const initialCategoryIndex = hasCategories ? 0 : -1

      this.setData({
        dialogVisible: true,
        isEdit: false,
        formData: {
          name: '',
          spec: '',
          unit: '',
          stock: 0,
          categoryId: initialCategoryId,
          categoryIndex: initialCategoryIndex
        }
      }, () => {
        console.log('dialogVisible set to true:', this.data.dialogVisible)
        console.log('formData after set:', this.data.formData)
      })
    })
  },

  // 显示编辑弹窗（需扩展）
  showEditDialog(e) {
    const goods = e.currentTarget.dataset.goods

    console.log('showEditDialog called, goods:', goods)
    console.log('goods.categoryId:', goods.categoryId)

    // 重新加载设备种类列表
    this.loadCategories().then(() => {
      console.log('重新加载后的 categoryList:', this.data.categoryList)

      // 查找对应的设备种类索引
      const categoryIndex = this.data.categoryList.findIndex(c => c._id === goods.categoryId)
      console.log('找到的 categoryIndex:', categoryIndex)

      this.setData({
        dialogVisible: true,
        isEdit: true,
        currentGoodsId: goods.goodsId,
        formData: {
          name: goods.name,
          spec: goods.spec,
          unit: goods.unit,
          stock: goods.stock,
          categoryId: goods.categoryId || '',
          categoryIndex: categoryIndex >= 0 ? categoryIndex : -1
        }
      }, () => {
        console.log('编辑对话框 formData:', this.data.formData)
      })
    })
  },

  // 弹窗确认
  async handleDialogConfirm() {
    const { name, spec, unit, stock, categoryId } = this.data.formData

    if (!name) {
      showToast('请输入货物名称', 'error')
      return
    }
    if (!unit) {
      showToast('请输入计量单位', 'error')
      return
    }

    showLoading(this.data.isEdit ? '更新中...' : '添加中...')

    try {
      let res
      if (this.data.isEdit) {
        res = await goodsApi.update({
          goodsId: this.data.currentGoodsId,
          name,
          spec,
          unit,
          categoryId
        })
      } else {
        res = await goodsApi.add({
          name,
          spec,
          unit,
          stock,
          categoryId
        })
      }

      hideLoading()
      if (res.success) {
        showToast(this.data.isEdit ? '更新成功' : '添加成功', 'success')
        this.handleDialogCancel()
        this.loadGoodsList()
      } else {
        showToast(res.message || '操作失败', 'error')
      }
    } catch (error) {
      hideLoading()
      console.error('操作失败：', error)
      showToast('操作失败，请重试', 'error')
    }
  },

  // 弹窗取消
  handleDialogCancel() {
    this.setData({
      dialogVisible: false
    })
  },

  // 表单输入处理
  handleNameChange(e) {
    this.setData({
      'formData.name': e.detail.value
    })
  },

  handleSpecChange(e) {
    this.setData({
      'formData.spec': e.detail.value
    })
  },

  handleUnitChange(e) {
    this.setData({
      'formData.unit': e.detail.value
    })
  },

  handleStockChange(e) {
    this.setData({
      'formData.stock': e.detail.value
    })
  },

  // 表单设备种类选择确认
  handleFormCategoryConfirm(e) {
    console.log('===== 货物管理 - 表单品类确认事件 =====')
    console.log('完整事件对象：', JSON.stringify(e))
    console.log('事件详情：', JSON.stringify(e.detail))
    console.log('e.detail.value:', e.detail.value)
    console.log('e.detail.label:', e.detail.label)
    console.log('e.detail.value 类型:', typeof e.detail.value)
    console.log('e.detail.label 类型:', typeof e.detail.label)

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
    console.log('selectedLabel 长度:', selectedLabel?.length)
    console.log('selectedLabel 字符编码:', Array.from(selectedLabel || '').map(c => c.charCodeAt(0)))

    // 通过名称匹配品类（优先使用 label）
    const selectedName = selectedLabel || selectedValue
    console.log('查找品类名称：', selectedName)
    console.log('selectedName 类型:', typeof selectedName)
    console.log('selectedName 长度:', selectedName?.length)

    // 检查 categoryList 是否存在
    if (!this.data.categoryList || this.data.categoryList.length === 0) {
      console.warn('categoryList 为空，无法处理选择')
      this.setData({
        formCategoryPickerVisible: false
      })
      return
    }

    // 打印所有品类用于调试
    console.log('===== 所有品类列表 =====')
    this.data.categoryList.forEach((item, index) => {
      console.log(`  [${index}] _id: "${item._id}", categoryId: "${item.categoryId}", name: "${item.name}"`)
    })
    console.log('品类总数：', this.data.categoryList.length)

    // 通过名称匹配（尝试多种方式）
    let categoryIndex = -1
    let selectedCategory = null

    // 方式1：精确匹配
    categoryIndex = this.data.categoryList.findIndex(item => item.name === selectedName)
    if (categoryIndex >= 0) {
      selectedCategory = this.data.categoryList[categoryIndex]
      console.log('方式1（精确匹配）找到品类，索引:', categoryIndex)
    }

    // 方式2：如果没找到，尝试包含匹配
    if (categoryIndex === -1 && selectedName) {
      categoryIndex = this.data.categoryList.findIndex(item => item.name && item.name.includes(selectedName))
      if (categoryIndex >= 0) {
        selectedCategory = this.data.categoryList[categoryIndex]
        console.log('方式2（包含匹配）找到品类，索引:', categoryIndex)
      }
    }

    // 方式3：如果还是没找到，尝试去除首尾空格后匹配
    if (categoryIndex === -1 && selectedName) {
      const trimmedName = selectedName.trim()
      categoryIndex = this.data.categoryList.findIndex(item => item.name === trimmedName)
      if (categoryIndex >= 0) {
        selectedCategory = this.data.categoryList[categoryIndex]
        console.log('方式3（去除空格匹配）找到品类，索引:', categoryIndex)
      }
    }

    console.log('最终 categoryIndex：', categoryIndex)
    console.log('最终 selectedCategory：', selectedCategory)

    // 检查是否找到品类
    if (categoryIndex === -1 || !selectedCategory) {
      console.warn('===== 未找到品类 =====')
      console.warn('selectedName:', selectedName)
      this.setData({
        formCategoryPickerVisible: false
      })
      showToast('未找到该品类', 'error')
      return
    }

    const categoryId = selectedCategory._id || selectedCategory.categoryId
    console.log('准备设置的 categoryId：', categoryId)
    console.log('准备设置的 categoryIndex：', categoryIndex)

    this.setData({
      'formData.categoryId': categoryId,
      'formData.categoryIndex': categoryIndex,
      formCategoryPickerVisible: false
    }, () => {
      console.log('setData 完成')
      console.log('更新后 formData.categoryId：', this.data.formData.categoryId)
      console.log('更新后 formData.categoryIndex：', this.data.formData.categoryIndex)
      console.log('更新后 categoryList[categoryIndex]：', this.data.categoryList[this.data.formData.categoryIndex])
    })
  },

  // 显示表单品类 picker
  showFormCategoryPicker() {
    console.log('显示表单品类 picker')
    console.log('categoryList:', this.data.categoryList)
    console.log('categoryList length:', this.data.categoryList.length)
    console.log('当前 formData.categoryId:', this.data.formData.categoryId)
    console.log('当前 formData.categoryIndex:', this.data.formData.categoryIndex)

    if (this.data.categoryList.length === 0) {
      showToast('暂无设备种类数据', 'none')
      return
    }

    // 设置 picker 的初始值为当前选中的品类名称
    let selectedCategoryName = ''
    if (this.data.formData.categoryIndex >= 0 && this.data.categoryList[this.data.formData.categoryIndex]) {
      selectedCategoryName = this.data.categoryList[this.data.formData.categoryIndex].name
    }
    const value = selectedCategoryName ? [selectedCategoryName] : []
    console.log('设置 picker value:', value)

    this.setData({
      formCategoryPickerValue: value,
      formCategoryPickerVisible: true
    })
  },

  // 关闭表单品类 picker
  handleFormCategoryPickerClose() {
    this.setData({
      formCategoryPickerVisible: false
    })
  },

  // ========== 品类管理相关方法 ==========

  // 显示品类管理抽屉
  showCategoryManageDialog() {
    this.setData({
      categoryDrawerVisible: true
    })
  },

  // 显示新增品类弹窗
  showAddCategoryDialog() {
    this.setData({
      categoryFormData: {
        name: '',
        description: '',
        order: this.data.categoryList.length + 1,
        parentId: '',
        type: 'system'
      },
      currentCategoryId: '',
      parentCategoryPickerValue: []
    })
    this.showCategoryDialog()
  },

  // 显示编辑品类弹窗
  showEditCategoryDialog(e) {
    const category = e.currentTarget.dataset.category
    this.setData({
      categoryFormData: {
        name: category.name,
        description: category.description,
        order: category.order,
        parentId: category.parentId || '',
        type: category.type || 'system'
      },
      currentCategoryId: category._id,
      parentCategoryPickerValue: category.parentId ? [category.parentId] : []
    })
    this.showCategoryDialog()
  },

  // 显示品类表单弹窗
  showCategoryDialog() {
    this.setData({
      categoryDialogVisible: true
    })
  },

  // 确认品类操作
  async handleCategoryConfirm() {
    const { name, description, order, parentId, type } = this.data.categoryFormData

    if (!name) {
      showToast('请输入品类名称', 'error')
      return
    }

    showLoading(this.data.currentCategoryId ? '更新中...' : '添加中...')

    try {
      let res
      if (this.data.currentCategoryId) {
        // 编辑品类
        res = await categoryApi.update({
          categoryId: this.data.currentCategoryId,
          name,
          description,
          order,
          parentId,
          type
        })
      } else {
        // 新增品类
        res = await categoryApi.add({
          name,
          description,
          order,
          parentId,
          type
        })
      }

      hideLoading()
      if (res.success) {
        showToast(this.data.currentCategoryId ? '更新成功' : '添加成功', 'success')
        this.handleCategoryDialogCancel()
        this.loadCategories()
      } else {
        showToast(res.message || '操作失败', 'error')
      }
    } catch (error) {
      hideLoading()
      console.error('操作失败：', error)
      showToast('操作失败，请重试', 'error')
    }
  },

  // 删除品类
  async handleDeleteCategory(e) {
    const category = e.currentTarget.dataset.category

    const confirm = await showConfirm(`确定要删除品类"${category.name}"吗？`)
    if (!confirm) return

    showLoading('删除中...')

    try {
      const res = await categoryApi.delete({
        categoryId: category._id
      })
      hideLoading()

      if (res.success) {
        showToast('删除成功', 'success')
        this.loadCategories()
        // 清空筛选条件
        this.setData({
          categoryId: '',
          categoryIndex: -1,
          page: 1,
          goodsList: []
        }, () => {
          this.loadGoodsList()
        })
      } else {
        showToast(res.message || '删除失败', 'error')
      }
    } catch (error) {
      hideLoading()
      console.error('删除品类失败：', error)
      showToast('删除失败，请重试', 'error')
    }
  },

  // 关闭品类抽屉
  handleCategoryDrawerClose() {
    this.setData({
      categoryDrawerVisible: false
    })
  },

  // 取消品类弹窗
  handleCategoryDialogCancel() {
    this.setData({
      categoryDialogVisible: false
    })
  },

  // 品类表单输入处理
  handleCategoryNameChange(e) {
    this.setData({
      'categoryFormData.name': e.detail.value
    })
  },

  handleCategoryDescChange(e) {
    this.setData({
      'categoryFormData.description': e.detail.value
    })
  },

  handleCategoryOrderChange(e) {
    this.setData({
      'categoryFormData.order': parseInt(e.detail.value) || 1
    })
  },

  // 显示父分类选择器
  showParentCategoryPicker() {
    if (this.data.systemCategoryList.length === 0) {
      showToast('暂无系统分类', 'none')
      return
    }

    const value = this.data.categoryFormData.parentId ? [this.data.categoryFormData.parentId] : []
    this.setData({
      parentCategoryPickerValue: value,
      parentCategoryPickerVisible: true
    })
  },

  // 确认选择父分类
  handleParentCategoryConfirm(e) {
    const [values] = e.detail.value
    const parentId = values[0]

    this.setData({
      'categoryFormData.parentId': parentId,
      'categoryFormData.type': parentId ? 'component' : 'system',
      parentCategoryPickerVisible: false
    })
  },

  // 关闭父分类选择器
  handleParentCategoryPickerClose() {
    this.setData({
      parentCategoryPickerVisible: false
    })
  },

  // 获取分类的 CSS 类名
  getCategoryClass(level) {
    return level === 2 ? 'child-category' : 'parent-category'
  },

  // 获取父分类名称
  getParentName(category, categoryList) {
    if (!category.parentId) {
      return ''
    }
    const parent = categoryList.find(cat => cat._id === category.parentId)
    return parent ? parent.name : ''
  },

  // 获取父分类名称（用于表单显示）
  getParentCategoryName(parentId, systemCategoryList) {
    if (!parentId) {
      return '作为顶级分类'
    }
    for (let i = 0; i < systemCategoryList.length; i++) {
      if (systemCategoryList[i]._id === parentId) {
        return systemCategoryList[i].name
      }
    }
    return '作为顶级分类'
  },

  // 获取选中的分类名称（用于筛选显示）
  getSelectedCategoryName(categoryId, categoryList, categoryIndex) {
    if (!categoryId || categoryIndex < 0) {
      return '全部品类'
    }
    return categoryList[categoryIndex].name
  },

  // 判断是否为子分类
  isChildCategory(category) {
    return category.level === 2
  },

  // 检查数据
  async checkData() {
    showLoading('检查数据中...')
    try {
      const res = await dataApi.check()

      if (res.success) {
        const { analysis, needsFix, needsCategory } = res.data
        hideLoading()
        console.log('数据检查结果：', res.data)

        // 构建结果消息
        let message = `货物总数：${analysis.total}\n`
        message += `有效分类：${analysis.validCategory}\n`
        message += `无效分类：${analysis.invalidCategory}\n`
        message += `无分类：${analysis.withoutCategory}`

        if (analysis.invalidCategory > 0 || analysis.withoutCategory > 0) {
          message += `\n\n需要修复：${analysis.invalidCategory + analysis.withoutCategory} 条`

          // 显示详细问题
          let problemList = '问题列表：\n'
          needsFix.forEach(item => {
            problemList += `• ${item.goodsId} (${item.name}): ${item.issue}\n`
          })
          needsCategory.forEach(item => {
            problemList += `• ${item.goodsId} (${item.name}): ${item.issue}\n`
          })

          // 询问是否修复
          const confirm = await showConfirm(`${message}\n\n${problemList}\n\n是否立即修复数据？`)

          if (confirm) {
            this.fixGoodsData()
          }
        } else {
          showToast('数据检查完成，未发现问题', 'success')
        }
      } else {
        hideLoading()
        showToast(res.message || '检查数据失败', 'error')
      }
    } catch (error) {
      hideLoading()
      console.error('检查数据失败：', error)
      showToast('检查数据失败，请重试', 'error')
    }
  },

  // 修复货物数据
  async fixGoodsData() {
    const confirm = await showConfirm('确定要修复货物数据吗？此操作将自动匹配正确的分类ID。')
    if (!confirm) return

    showLoading('修复数据中...')
    try {
      const res = await dataApi.fixGoods()
      hideLoading()

      if (res.success) {
        const { totalGoods, fixedCount, invalidCategoryCount, errors } = res.data

        let message = `修复完成！\n`
        message += `处理货物：${totalGoods} 条\n`
        message += `修复成功：${fixedCount} 条\n`

        if (invalidCategoryCount > 0) {
          message += `无效分类：${invalidCategoryCount} 条（无法修复）\n`
        }

        if (errors && errors.length > 0) {
          message += `\n未修复的问题：\n`
          errors.slice(0, 5).forEach((err, index) => {
            message += `${index + 1}. ${err.goodsId} - ${err.error}\n`
          })
          if (errors.length > 5) {
            message += `... 还有 ${errors.length - 5} 个问题\n`
          }
        }

        showToast(message, 'success', 3000)

        // 刷新列表
        this.loadGoodsList()
      } else {
        showToast(res.message || '修复数据失败', 'error')
      }
    } catch (error) {
      hideLoading()
      console.error('修复数据失败：', error)
      showToast('修复数据失败，请重试', 'error')
    }
  },

  // 清空所有设备数据
  async clearAllData() {
    const confirm = await showConfirm('确定要清空所有设备数据吗？此操作将删除所有设备，无法恢复！')
    if (!confirm) return

    showLoading('清空数据中...')
    try {
      const res = await goodsApi.clearAll()
      hideLoading()

      if (res.success) {
        showToast(`已删除 ${res.data.count} 条设备数据`, 'success')

        // 刷新列表
        this.setData({
          page: 1,
          goodsList: []
        }, () => {
          this.loadGoodsList()
        })
      } else {
        showToast(res.message || '清空数据失败', 'error')
      }
    } catch (error) {
      hideLoading()
      console.error('清空数据失败：', error)
      showToast('清空数据失败，请重试', 'error')
    }
  },

  // 初始化设备数据
  async initAllData() {
    const confirm = await showConfirm('确定要初始化设备数据吗？此操作将清空现有数据并添加标准设备列表。')
    if (!confirm) return

    showLoading('初始化数据中...')
    try {
      console.log('开始调用 initGoods 云函数...')
      const res = await goodsApi.init()
      console.log('initGoods 云函数返回结果：', res)
      hideLoading()

      if (res.success) {
        console.log('初始化成功，添加了', res.data.count, '条数据')
        showToast(`成功添加 ${res.data.count} 条设备数据`, 'success')

        // 刷新列表
        this.setData({
          page: 1,
          goodsList: []
        }, () => {
          this.loadGoodsList()
        })
      } else {
        console.error('初始化数据失败：', res.message, res.error)
        showToast(res.message || '初始化数据失败', 'error')
      }
    } catch (error) {
      hideLoading()
      console.error('初始化数据失败：', error)
      showToast('初始化数据失败，请重试', 'error')
    }
  },

  // 初始化设备分类
  async initCategories() {
    const confirm = await showConfirm('确定要初始化设备分类吗？此操作将清空现有分类并添加新的分类系统。')
    if (!confirm) return

    showLoading('初始化分类中...')
    try {
      console.log('开始调用 initCategories 云函数...')
      const res = await categoryApi.init()
      console.log('initCategories 云函数返回结果：', res)
      hideLoading()

      if (res.success) {
        console.log('初始化成功，添加了', res.data.count, '个分类')
        showToast(`成功添加 ${res.data.count} 个设备分类`, 'success')

        // 重新加载分类和货物列表
        this.setData({
          categoryId: '',
          categoryIndex: -1,
          page: 1,
          goodsList: []
        }, () => {
          this.loadCategories()
          this.loadGoodsList()
        })
      } else {
        console.error('初始化分类失败：', res.message, res.error)
        showToast(res.message || '初始化分类失败', 'error')
      }
    } catch (error) {
      hideLoading()
      console.error('初始化分类失败：', error)
      showToast('初始化分类失败，请重试', 'error')
    }
  }
})
