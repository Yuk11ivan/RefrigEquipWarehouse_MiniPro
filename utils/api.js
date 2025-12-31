const { requestCloudFunction } = require('./request.js')

/**
 * 设备种类相关API
 */
const categoryApi = {
  // 获取设备种类列表
  getList: () => {
    return requestCloudFunction('getCategories', {})
  },

  // 初始化设备种类
  init: () => {
    return requestCloudFunction('initCategories', {})
  },

  // 新增品类
  add: (data) => {
    return requestCloudFunction('addCategory', data)
  },

  // 更新品类
  update: (data) => {
    return requestCloudFunction('updateCategory', data)
  },

  // 删除品类
  delete: (data) => {
    return requestCloudFunction('deleteCategory', data)
  }
}

/**
 * 货物相关API
 */
const goodsApi = {
  // 获取货物列表
  getList: (params) => {
    return requestCloudFunction('getGoods', params)
  },

  // 新增货物
  add: (data) => {
    return requestCloudFunction('addGoods', data)
  },

  // 更新货物
  update: (data) => {
    return requestCloudFunction('updateGoods', data)
  },

  // 删除货物
  delete: (data) => {
    return requestCloudFunction('deleteGoods', data)
  },

  // 清空所有货物
  clearAll: () => {
    return requestCloudFunction('clearAllGoods', {})
  },

  // 初始化货物数据
  init: () => {
    return requestCloudFunction('initGoods', {})
  }
}

/**
 * 出入库相关API
 */
const stockApi = {
  // 入库
  in: (data) => {
    return requestCloudFunction('inStock', data)
  },

  // 出库
  out: (data) => {
    return requestCloudFunction('outStock', data)
  },

  // 获取出入库记录
  getRecords: (params) => {
    return requestCloudFunction('getStockRecord', params)
  }
}

/**
 * 统计相关API
 */
const statsApi = {
  // 获取库存统计
  getStockStats: (params) => {
    return requestCloudFunction('getStockStats', params)
  }
}

/**
 * 数据管理API
 */
const dataApi = {
  // 检查数据
  check: () => {
    return requestCloudFunction('checkData', {})
  },

  // 修复货物数据
  fixGoods: () => {
    return requestCloudFunction('fixGoodsData', {})
  }
}

module.exports = {
  categoryApi,
  goodsApi,
  stockApi,
  statsApi,
  dataApi
}
