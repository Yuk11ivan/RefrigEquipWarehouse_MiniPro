// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

// 云函数入口函数
exports.main = async (event, context) => {
  try {
    console.log('开始修复货物数据...')

    // 获取所有货物数据
    const goodsResult = await db.collection('goods').get()
    console.log('货物总数：', goodsResult.data.length)

    // 获取所有分类数据
    const categoryResult = await db.collection('categories').get()
    console.log('分类总数：', categoryResult.data.length)

    // 创建分类映射（categoryId -> _id）
    const categoryMap = {}
    categoryResult.data.forEach(category => {
      categoryMap[category.categoryId] = category._id
    })
    console.log('分类映射：', categoryMap)

    // 统计信息
    let fixedCount = 0
    let invalidCategoryCount = 0
    const errors = []

    // 遍历所有货物，检查并修复数据
    for (const goods of goodsResult.data) {
      console.log(`\n处理货物: ${goods.goodsId} - ${goods.name}`)
      console.log('  当前 categoryId:', goods.categoryId)

      // 检查分类是否存在
      if (goods.categoryId) {
        // 尝试通过 categoryId 查找分类
        let category = categoryResult.data.find(cat => cat.categoryId === goods.categoryId)

        if (category) {
          console.log('  ✓ 找到分类:', category.name)
          // 检查是否需要更新为 _id
          if (goods.categoryId !== category._id) {
            console.log(`  需要更新 categoryId: ${goods.categoryId} -> ${category._id}`)
            try {
              await db.collection('goods').doc(goods._id).update({
                data: {
                  categoryId: category._id,
                  categoryName: category.name,
                  updateTime: db.serverDate()
                }
              })
              fixedCount++
              console.log('  ✓ 更新成功')
            } catch (error) {
              console.error('  ✗ 更新失败:', error)
              errors.push({
                goodsId: goods.goodsId,
                error: error.message
              })
            }
          } else {
            console.log('  ✓ categoryId 已正确，无需更新')
          }
        } else {
          console.log('  ✗ 未找到分类，categoryId:', goods.categoryId)
          invalidCategoryCount++
          errors.push({
            goodsId: goods.goodsId,
            name: goods.name,
            issue: '分类不存在',
            categoryId: goods.categoryId
          })
        }
      } else {
        console.log('  ⚠ 货物未设置分类')
        errors.push({
          goodsId: goods.goodsId,
          name: goods.name,
          issue: '未设置分类'
        })
      }
    }

    console.log('\n========== 修复结果 ==========')
    console.log('处理货物总数：', goodsResult.data.length)
    console.log('修复成功数量：', fixedCount)
    console.log('无效分类数量：', invalidCategoryCount)
    console.log('问题数量：', errors.length)

    if (errors.length > 0) {
      console.log('\n问题列表：')
      errors.forEach((err, index) => {
        console.log(`${index + 1}. ${err.goodsId} - ${err.name}`)
        console.log(`   问题: ${err.issue || err.error}`)
      })
    }

    return {
      success: true,
      message: '数据修复完成',
      data: {
        totalGoods: goodsResult.data.length,
        fixedCount: fixedCount,
        invalidCategoryCount: invalidCategoryCount,
        errorCount: errors.length,
        errors: errors.slice(0, 100) // 最多返回100个错误
      }
    }
  } catch (error) {
    console.error('修复货物数据失败：', error)
    return {
      success: false,
      message: '修复数据失败',
      error: error.message
    }
  }
}
