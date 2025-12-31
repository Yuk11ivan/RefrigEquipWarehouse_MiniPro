// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

// 云函数入口函数
exports.main = async (event, context) => {
  const { goodsId } = event

  try {
    // 删除货物
    await db.collection('goods').where({
      goodsId
    }).remove()

    return {
      success: true,
      message: '删除成功'
    }
  } catch (error) {
    console.error('删除货物失败：', error)
    return {
      success: false,
      message: '删除失败，请重试',
      error: error.message
    }
  }
}
