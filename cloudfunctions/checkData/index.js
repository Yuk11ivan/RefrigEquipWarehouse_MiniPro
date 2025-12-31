// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

// 云函数入口函数
exports.main = async (event, context) => {
  try {
    console.log('开始检查数据库数据...')

    // 获取所有货物数据
    const goodsResult = await db.collection('goods').get()
    console.log('货物总数：', goodsResult.data.length)

    // 获取所有分类数据
    const categoryResult = await db.collection('categories').get()
    console.log('分类总数：', categoryResult.data.length)

    // 创建分类ID集合（包含 categoryId 和 _id）
    const categoryIds = new Set()
    categoryResult.data.forEach(category => {
      categoryIds.add(category.categoryId)
      categoryIds.add(category._id)
    })

    // 分析货物数据
    const analysis = {
      total: goodsResult.data.length,
      withCategory: 0,
      withoutCategory: 0,
      invalidCategory: 0,
      validCategory: 0,
      categoryDetails: {}
    }

    // 遍历货物并分类统计
    for (const goods of goodsResult.data) {
      if (!goods.categoryId) {
        analysis.withoutCategory++
        continue
      }

      // 检查分类ID是否存在于分类表中
      if (categoryIds.has(goods.categoryId)) {
        analysis.withCategory++
        analysis.validCategory++

        // 按分类ID分组统计
        if (!analysis.categoryDetails[goods.categoryId]) {
          analysis.categoryDetails[goods.categoryId] = {
            categoryId: goods.categoryId,
            categoryName: categoryResult.data.find(cat => cat.categoryId === goods.categoryId || cat._id === goods.categoryId)?.name || '未知',
            goodsCount: 0
          }
        }
        analysis.categoryDetails[goods.categoryId].goodsCount++
      } else {
        analysis.invalidCategory++
      }
    }

    console.log('\n========== 数据分析结果 ==========')
    console.log('货物总数：', analysis.total)
    console.log('有分类的货物：', analysis.withCategory)
    console.log('无分类的货物：', analysis.withoutCategory)
    console.log('分类有效的货物：', analysis.validCategory)
    console.log('分类无效的货物：', analysis.invalidCategory)

    console.log('\n分类分布：')
    Object.values(analysis.categoryDetails).forEach(detail => {
      console.log(`  ${detail.categoryName}: ${detail.goodsCount} 个货物`)
    })

    // 列出无效分类的货物
    if (analysis.invalidCategory > 0) {
      console.log('\n无效分类的货物列表：')
      for (const goods of goodsResult.data) {
        if (goods.categoryId && !categoryIds.has(goods.categoryId)) {
          console.log(`  - ${goods.goodsId} (${goods.name}): categoryId=${goods.categoryId}`)
        }
      }
    }

    // 列出无分类的货物
    if (analysis.withoutCategory > 0) {
      console.log('\n无分类的货物列表：')
      for (const goods of goodsResult.data) {
        if (!goods.categoryId) {
          console.log(`  - ${goods.goodsId} (${goods.name}): 无分类`)
        }
      }
    }

    return {
      success: true,
      message: '数据检查完成',
      data: {
        analysis: analysis,
        categoryDetails: Object.values(analysis.categoryDetails),
        // 列出需要修复的货物（最多50个）
        needsFix: goodsResult.data
          .filter(goods => goods.categoryId && !categoryIds.has(goods.categoryId))
          .slice(0, 50)
          .map(goods => ({
            goodsId: goods.goodsId,
            name: goods.name,
            categoryId: goods.categoryId,
            issue: '分类不存在'
          })),
        // 列出无分类的货物（最多50个）
        needsCategory: goodsResult.data
          .filter(goods => !goods.categoryId)
          .slice(0, 50)
          .map(goods => ({
            goodsId: goods.goodsId,
            name: goods.name,
            issue: '未设置分类'
          }))
      }
    }
  } catch (error) {
    console.error('检查数据失败：', error)
    return {
      success: false,
      message: '检查数据失败',
      error: error.message
    }
  }
}
