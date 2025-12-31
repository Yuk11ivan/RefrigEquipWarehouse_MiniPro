// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

// 云函数入口函数
exports.main = async (event, context) => {
  const { keyword = '', categoryId = '', page = 1, pageSize = 20 } = event

  try {
    let whereCondition = {}

    // 设备种类筛选
    if (categoryId) {
      whereCondition.categoryId = categoryId
    }

    // 关键词搜索
    if (keyword) {
      if (categoryId) {
        whereCondition = db.command.and({
          categoryId
        }, db.command.or({
          name: db.RegExp({
            regexp: keyword,
            options: 'i'
          })
        }, {
          spec: db.RegExp({
            regexp: keyword,
            options: 'i'
          })
        }))
      } else {
        whereCondition = db.command.or({
          name: db.RegExp({
            regexp: keyword,
            options: 'i'
          })
        }, {
          spec: db.RegExp({
            regexp: keyword,
            options: 'i'
          })
        })
      }
    }

    // 获取总数
    const countResult = await db.collection('goods').where(whereCondition).count()
    const total = countResult.total

    // 分页查询
    const goodsResult = await db.collection('goods')
      .where(whereCondition)
      .skip((page - 1) * pageSize)
      .limit(pageSize)
      .orderBy('createTime', 'desc')
      .get()

    return {
      success: true,
      data: {
        list: goodsResult.data,
        total,
        page,
        pageSize,
        totalPages: Math.ceil(total / pageSize)
      }
    }
  } catch (error) {
    console.error('获取货物列表失败：', error)
    return {
      success: false,
      message: '获取货物列表失败',
      error: error.message
    }
  }
}
