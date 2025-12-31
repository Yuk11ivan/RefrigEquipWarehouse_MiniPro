// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

// 云函数入口函数
exports.main = async (event, context) => {
  try {
    // 获取设备种类列表
    const result = await db.collection('categories')
      .orderBy('order', 'asc')
      .get()

    return {
      success: true,
      data: result.data
    }
  } catch (error) {
    console.error('获取设备种类失败：', error)
    return {
      success: false,
      message: '获取设备种类失败',
      error: error.message
    }
  }
}
