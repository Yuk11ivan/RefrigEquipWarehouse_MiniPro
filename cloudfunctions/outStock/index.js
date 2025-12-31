// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()
const _ = db.command

// 云函数入口函数
exports.main = async (event, context) => {
  const { goodsId, num, date, remark, operator } = event

  try {
    // 获取货物当前库存
    const goodsResult = await db.collection('goods').where({
      goodsId
    }).get()

    if (goodsResult.data.length === 0) {
      return {
        success: false,
        message: '货物不存在'
      }
    }

    const goods = goodsResult.data[0]
    const oldStock = goods.stock

    // 检查库存是否充足
    if (oldStock < Number(num)) {
      return {
        success: false,
        message: '库存不足，无法出库',
        data: {
          currentStock: oldStock
        }
      }
    }

    const newStock = oldStock - Number(num)

    // 生成出库记录ID
    const countResult = await db.collection('stockRecord').count()
    const count = countResult.total
    const recordId = `OUT-${String(count + 1).padStart(4, '0')}`

    // 更新货物库存
    await db.collection('goods').where({
      goodsId
    }).update({
      data: {
        stock: newStock,
        updateTime: db.serverDate()
      }
    })

    // 添加出库记录
    await db.collection('stockRecord').add({
      data: {
        recordId,
        goodsId,
        type: 'out',
        num: Number(num),
        oldStock,
        newStock,
        date,
        remark: remark || '',
        operator,
        operateTime: db.serverDate()
      }
    })

    return {
      success: true,
      message: '出库成功',
      data: {
        oldStock,
        newStock
      }
    }
  } catch (error) {
    console.error('出库失败：', error)
    return {
      success: false,
      message: '出库失败，请重试',
      error: error.message
    }
  }
}
