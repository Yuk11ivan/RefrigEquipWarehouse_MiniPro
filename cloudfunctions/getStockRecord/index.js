// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

// 云函数入口函数
exports.main = async (event, context) => {
  const { type = 'all', keyword = '', page = 1, pageSize = 20 } = event

  try {
    let whereCondition = {}

    // 类型筛选
    if (type && type !== 'all') {
      whereCondition.type = type
    }

    // 关键词搜索
    if (keyword) {
      whereCondition.goodsId = db.RegExp({
        regexp: keyword,
        options: 'i'
      })
    }

    // 获取总数
    const countResult = await db.collection('stockRecord').where(whereCondition).count()
    const total = countResult.total

    // 分页查询
    const recordResult = await db.collection('stockRecord')
      .where(whereCondition)
      .skip((page - 1) * pageSize)
      .limit(pageSize)
      .orderBy('operateTime', 'desc')
      .get()

    return {
      success: true,
      data: {
        list: recordResult.data,
        total,
        page,
        pageSize,
        totalPages: Math.ceil(total / pageSize)
      }
    }
  } catch (error) {
    console.error('获取出入库记录失败：', error)
    return {
      success: false,
      message: '获取出入库记录失败',
      error: error.message
    }
  }
}
