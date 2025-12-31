// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

// 云函数入口函数
exports.main = async (event, context) => {
  const { goodsId, name, spec, unit, categoryId } = event

  try {
    // 验证货物是否存在
    const goodsResult = await db.collection('goods').where({
      goodsId: goodsId
    }).get()

    if (!goodsResult.data || goodsResult.data.length === 0) {
      return {
        success: false,
        message: '货物不存在'
      }
    }

    // 如果提供了 categoryId，验证分类是否存在
    if (categoryId) {
      const categoryResult = await db.collection('categories').where({
        categoryId: categoryId
      }).get()

      if (!categoryResult.data || categoryResult.data.length === 0) {
        console.warn('分类不存在，categoryId:', categoryId)
        return {
          success: false,
          message: '指定的分类不存在'
        }
      }
    }

    // 更新货物信息
    const result = await db.collection('goods').where({
      goodsId: goodsId
    }).update({
      data: {
        name,
        spec,
        unit,
        categoryId,
        updateTime: db.serverDate()
      }
    })

    return {
      success: true,
      message: '更新成功',
      data: {
        _id: goodsResult.data[0]._id,
        goodsId
      }
    }
  } catch (error) {
    console.error('更新货物失败：', error)
    return {
      success: false,
      message: '更新失败，请重试',
      error: error.message
    }
  }
}
