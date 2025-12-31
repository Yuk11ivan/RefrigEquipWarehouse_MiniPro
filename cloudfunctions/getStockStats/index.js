// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

// 云函数入口函数
exports.main = async (event, context) => {
  const { type = 'all' } = event

  try {
    // 构建查询条件
    let whereCondition = {}

    if (type !== 'all') {
      // 获取该一级分类的所有子分类
      const subCategoriesResult = await db.collection('categories')
        .where({ parentId: type })
        .get()

      const categoryIds = [type, ...subCategoriesResult.data.map(cat => cat.categoryId)]
      whereCondition.categoryId = db.command.in(categoryIds)
    }

    // 获取所有货物数据
    const goodsResult = await db.collection('goods').where(whereCondition).get()

    // 获取所有一级分类
    const categoriesResult = await db.collection('categories')
      .where({
        level: 1
      })
      .orderBy('order', 'asc')
      .get()

    const categories = categoriesResult.data
    const categoryMap = {}
    const parentMap = {}

    // 构建分类映射和父级映射
    const allCategories = await db.collection('categories').get()
    allCategories.data.forEach(cat => {
      categoryMap[cat.categoryId] = cat
      if (cat.parentId) {
        parentMap[cat.categoryId] = cat.parentId
      }
    })

    // 计算统计数据
    const goodsList = goodsResult.data
    
    // 计算总库存，过滤掉没有库存的数据
    const totalStock = goodsList.reduce((sum, item) => {
      const stock = item.stock || 0
      // 确保库存是数字
      return sum + (typeof stock === 'number' ? stock : parseInt(stock) || 0)
    }, 0)
    
    const totalGoodsCount = goodsList.length

    // 按库存排序，没有库存的放到最后
    const sortedGoodsList = goodsList
      .filter(item => item.name && item.goodsId) // 只显示完整数据的货物
      .sort((a, b) => {
        const stockA = a.stock || 0
        const stockB = b.stock || 0
        return stockB - stockA
      })

    // 按一级分类聚合数据用于饼图
    const categoryStockMap = {}
    goodsList.forEach(item => {
      const categoryId = item.categoryId
      if (!categoryId) return

      // 确定一级分类ID
      let topLevelCategoryId = categoryId
      const category = categoryMap[categoryId]
      if (category && category.parentId) {
        // 如果是二级分类，使用其父级（一级分类）
        topLevelCategoryId = category.parentId
      }

      // 获取一级分类信息
      const topLevelCategory = categoryMap[topLevelCategoryId]
      if (!topLevelCategory) return

      const stock = item.stock || 0
      if (stock > 0) {
        if (!categoryStockMap[topLevelCategoryId]) {
          categoryStockMap[topLevelCategoryId] = {
            name: topLevelCategory.name,
            value: 0
          }
        }
        categoryStockMap[topLevelCategoryId].value += stock
      }
    })

    // 生成饼图数据（按一级分类聚合）
    const pieData = Object.values(categoryStockMap).sort((a, b) => b.value - a.value)

    // 按一级分类聚合数据用于柱状图
    const categoryData = categories.map(cat => {
      // 计算该一级分类及其所有子分类的库存总和
      const childCategoryIds = [cat.categoryId]
      allCategories.data.forEach(subCat => {
        if (subCat.parentId === cat.categoryId) {
          childCategoryIds.push(subCat.categoryId)
        }
      })

      const stock = goodsList
        .filter(item => childCategoryIds.includes(item.categoryId))
        .reduce((sum, item) => sum + (item.stock || 0), 0)

      return {
        categoryId: cat.categoryId,
        name: cat.name,
        value: stock
      }
    }).filter(item => item.value > 0) // 只显示有库存的分类

    const barData = categoryData.sort((a, b) => b.value - a.value)

    // 按二级分类聚合数据
    const subCategoryStockMap = {}
    goodsList.forEach(item => {
      const categoryId = item.categoryId
      if (!categoryId) return

      // 只处理二级分类
      const category = categoryMap[categoryId]
      if (!category || category.level !== 2) return

      // 如果type不是'all'，检查二级分类是否属于选中的一级分类
      if (type !== 'all' && category.parentId !== type) {
        return
      }

      const stock = item.stock || 0
      if (stock > 0) {
        if (!subCategoryStockMap[categoryId]) {
          subCategoryStockMap[categoryId] = {
            categoryId: categoryId,
            name: category.name,
            value: 0,
            parentName: categoryMap[category.parentId]?.name || ''
          }
        }
        subCategoryStockMap[categoryId].value += stock
      }
    })

    // 生成二级分类的饼图和柱状图数据
    const subCategoryData = Object.values(subCategoryStockMap)
      .sort((a, b) => b.value - a.value)
      .slice(0, 10) // 只取前10个

    const subCategoryPieData = subCategoryData.map(item => ({
      name: item.name,
      value: item.value,
      parentName: item.parentName
    }))

    const subCategoryBarData = subCategoryData.map(item => ({
      categoryId: item.categoryId,
      name: item.name,
      value: item.value,
      parentName: item.parentName
    }))

    return {
      success: true,
      data: {
        totalStock,
        totalGoodsCount,
        goodsList: sortedGoodsList,
        pieData,
        barData,
        categories: categories, // 返回一级分类列表供前端使用
        subCategoryPieData, // 二级分类饼图数据
        subCategoryBarData // 二级分类柱状图数据
      }
    }
  } catch (error) {
    console.error('获取库存统计失败：', error)
    return {
      success: false,
      message: '获取库存统计失败',
      error: error.message
    }
  }
}
