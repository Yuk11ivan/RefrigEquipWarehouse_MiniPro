// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

// 云函数入口函数
exports.main = async (event, context) => {
  try {
    const wxContext = cloud.getWXContext()

    // 查询所有设备数据
    const res = await db.collection('goods').get()

    if (res.data.length === 0) {
      return {
        success: true,
        message: '设备数据为空，无需清空',
        data: {
          count: 0
        }
      }
    }

    // 获取所有文档的ID
    const ids = res.data.map(item => item._id)

    // 分批删除设备数据
    for (const id of ids) {
      await db.collection('goods').doc(id).remove()
    }

    return {
      success: true,
      message: `成功删除 ${ids.length} 条设备数据`,
      data: {
        count: ids.length
      }
    }
  } catch (error) {
    console.error('清空设备数据失败：', error)
    return {
      success: false,
      message: '清空设备数据失败',
      error: error.message
    }
  }
}
