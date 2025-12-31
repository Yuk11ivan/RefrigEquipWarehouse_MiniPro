// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

// 云函数入口函数
exports.main = async (event, context) => {
  try {
    const { name, description, order, parentId, type } = event

    if (!name) {
      return {
        success: false,
        message: '品类名称不能为空'
      }
    }

    // 生成品类ID
    const count = await db.collection('categories').count()
    const categoryId = `CAT-${String(count.total + 1).padStart(3, '0')}`

    // 如果有父分类，获取父分类信息
    let level = 1
    if (parentId) {
      level = 2
    }

    // 添加品类
    const result = await db.collection('categories').add({
      data: {
        categoryId,
        name,
        description: description || '',
        order: order || 1,
        parentId: parentId || '',
        type: type || (parentId ? 'component' : 'system'),
        level: level,
        createTime: db.serverDate()
      }
    })

    return {
      success: true,
      message: '添加成功',
      data: {
        _id: result._id,
        categoryId
      }
    }
  } catch (error) {
    console.error('添加品类失败：', error)
    return {
      success: false,
      message: '添加品类失败',
      error: error.message
    }
  }
}
