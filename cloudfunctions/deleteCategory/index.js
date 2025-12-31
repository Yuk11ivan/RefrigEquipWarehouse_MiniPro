// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()
const _ = db.command

// 云函数入口函数
exports.main = async (event, context) => {
  try {
    const { categoryId } = event

    if (!categoryId) {
      return {
        success: false,
        message: '品类ID不能为空'
      }
    }

    // 检查是否有货物使用该品类
    const goodsResult = await db.collection('goods').where({
      categoryId
    }).count()

    if (goodsResult.total > 0) {
      return {
        success: false,
        message: `该品类下还有 ${goodsResult.total} 个货物，无法删除`
      }
    }

    // 查找品类
    const result = await db.collection('categories').where({
      categoryId
    }).get()

    if (!result.data || result.data.length === 0) {
      return {
        success: false,
        message: '品类不存在'
      }
    }

    const category = result.data[0]

    // 删除品类
    await db.collection('categories').doc(category._id).remove()

    return {
      success: true,
      message: '删除成功',
      data: {
        categoryId
      }
    }
  } catch (error) {
    console.error('删除品类失败：', error)
    return {
      success: false,
      message: '删除品类失败',
      error: error.message
    }
  }
}
