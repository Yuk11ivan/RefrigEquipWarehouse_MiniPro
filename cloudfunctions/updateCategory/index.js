// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

// 云函数入口函数
exports.main = async (event, context) => {
  try {
    const { categoryId, name, description, order, parentId, type } = event

    if (!categoryId) {
      return {
        success: false,
        message: '品类ID不能为空'
      }
    }

    if (!name) {
      return {
        success: false,
        message: '品类名称不能为空'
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

    // 确定层级
    let level = category.level || 1
    if (parentId !== undefined) {
      level = parentId ? 2 : 1
    }

    // 确定类型
    let categoryType = category.type || (category.level === 1 ? 'system' : 'component')
    if (type !== undefined) {
      categoryType = type
    } else if (level !== category.level) {
      categoryType = level === 1 ? 'system' : 'component'
    }

    // 更新品类
    await db.collection('categories').doc(category._id).update({
      data: {
        name,
        description: description || '',
        order: order || 1,
        parentId: parentId !== undefined ? parentId : category.parentId,
        type: categoryType,
        level: level,
        updateTime: db.serverDate()
      }
    })

    return {
      success: true,
      message: '更新成功',
      data: {
        categoryId
      }
    }
  } catch (error) {
    console.error('更新品类失败：', error)
    return {
      success: false,
      message: '更新品类失败',
      error: error.message
    }
  }
}
