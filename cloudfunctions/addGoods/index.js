// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()
const _ = db.command

// 云函数入口函数
exports.main = async (event, context) => {
  const { name, spec, unit, stock, categoryId = '' } = event

  // 生成货物ID
  const countResult = await db.collection('goods').count()
  const count = countResult.total
  const goodsId = `LGJ-${String(count + 1).padStart(3, '0')}`

  try {
    // 新增货物
    const result = await db.collection('goods').add({
      data: {
        goodsId,
        name,
        spec,
        unit,
        categoryId,
        stock: Number(stock),
        createTime: db.serverDate(),
        updateTime: db.serverDate()
      }
    })

    return {
      success: true,
      message: '添加成功',
      data: {
        _id: result._id,
        goodsId
      }
    }
  } catch (error) {
    console.error('添加货物失败：', error)
    return {
      success: false,
      message: '添加失败，请重试',
      error: error.message
    }
  }
}
