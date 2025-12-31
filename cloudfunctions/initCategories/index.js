// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

// 云函数入口函数
exports.main = async (event, context) => {
  try {
    // 定义设备种类数据（新设计的层级结构）
    const categories = [
      // 一级分类：制冷设备类
      {
        categoryId: 'CAT-001',
        name: '核心制冷系统',
        description: '冷风机核心制冷零件',
        order: 1,
        parentId: '',
        type: 'system',
        level: 1,
        createTime: db.serverDate()
      },
      {
        categoryId: 'CAT-002',
        name: '送风系统',
        description: '风机、风叶、风口等送风相关零件',
        order: 2,
        parentId: '',
        type: 'system',
        level: 1,
        createTime: db.serverDate()
      },
      {
        categoryId: 'CAT-003',
        name: '控制系统',
        description: '温控器、压力控制器、电磁阀等控制零件',
        order: 3,
        parentId: '',
        type: 'system',
        level: 1,
        createTime: db.serverDate()
      },
      // 一级分类：生产设备类
      {
        categoryId: 'CAT-004',
        name: '金属加工设备',
        description: '折弯机、冲床等金属加工设备',
        order: 4,
        parentId: '',
        type: 'system',
        level: 1,
        createTime: db.serverDate()
      },
      {
        categoryId: 'CAT-005',
        name: '焊接设备',
        description: '氩弧焊机、点焊机等焊接设备',
        order: 5,
        parentId: '',
        type: 'system',
        level: 1,
        createTime: db.serverDate()
      },
      // 一级分类：安装调试工具
      {
        categoryId: 'CAT-006',
        name: '测量仪器',
        description: '万用表、测温仪等测量仪器',
        order: 6,
        parentId: '',
        type: 'system',
        level: 1,
        createTime: db.serverDate()
      },
      {
        categoryId: 'CAT-007',
        name: '安装工具',
        description: '扭矩扳手等安装工具',
        order: 7,
        parentId: '',
        type: 'system',
        level: 1,
        createTime: db.serverDate()
      },
      // 一级分类：维修保养工具
      {
        categoryId: 'CAT-008',
        name: '清洗设备',
        description: '高压清洗机等清洗设备',
        order: 8,
        parentId: '',
        type: 'system',
        level: 1,
        createTime: db.serverDate()
      },
      {
        categoryId: 'CAT-009',
        name: '回收设备',
        description: '冷媒回收机等回收设备',
        order: 9,
        parentId: '',
        type: 'system',
        level: 1,
        createTime: db.serverDate()
      },
      {
        categoryId: 'CAT-010',
        name: '维修工具',
        description: '套筒扳手等维修工具',
        order: 10,
        parentId: '',
        type: 'system',
        level: 1,
        createTime: db.serverDate()
      },

      // 二级分类：核心制冷系统子类
      {
        categoryId: 'CAT-011',
        name: '压缩机',
        description: '制冷系统核心压缩机',
        order: 1,
        parentId: 'CAT-001',
        type: 'component',
        level: 2,
        createTime: db.serverDate()
      },
      {
        categoryId: 'CAT-012',
        name: '冷凝器',
        description: '制冷系统冷凝器',
        order: 2,
        parentId: 'CAT-001',
        type: 'component',
        level: 2,
        createTime: db.serverDate()
      },
      {
        categoryId: 'CAT-013',
        name: '蒸发器',
        description: '制冷系统蒸发器',
        order: 3,
        parentId: 'CAT-001',
        type: 'component',
        level: 2,
        createTime: db.serverDate()
      },
      {
        categoryId: 'CAT-014',
        name: '膨胀阀',
        description: '制冷系统膨胀阀',
        order: 4,
        parentId: 'CAT-001',
        type: 'component',
        level: 2,
        createTime: db.serverDate()
      },
      {
        categoryId: 'CAT-015',
        name: '储液器',
        description: '制冷系统储液器',
        order: 5,
        parentId: 'CAT-001',
        type: 'component',
        level: 2,
        createTime: db.serverDate()
      },

      // 二级分类：送风系统子类
      {
        categoryId: 'CAT-016',
        name: '风叶',
        description: '用于送风系统的风叶组件',
        order: 1,
        parentId: 'CAT-002',
        type: 'component',
        level: 2,
        createTime: db.serverDate()
      },
      {
        categoryId: 'CAT-017',
        name: '风机',
        description: '用于送风系统的风机组件',
        order: 2,
        parentId: 'CAT-002',
        type: 'component',
        level: 2,
        createTime: db.serverDate()
      },
      {
        categoryId: 'CAT-018',
        name: '风口',
        description: '用于送风系统的风口组件',
        order: 3,
        parentId: 'CAT-002',
        type: 'component',
        level: 2,
        createTime: db.serverDate()
      },

      // 二级分类：控制系统子类
      {
        categoryId: 'CAT-019',
        name: '温控器',
        description: '温度控制器',
        order: 1,
        parentId: 'CAT-003',
        type: 'component',
        level: 2,
        createTime: db.serverDate()
      },
      {
        categoryId: 'CAT-020',
        name: '压力控制器',
        description: '压力控制器',
        order: 2,
        parentId: 'CAT-003',
        type: 'component',
        level: 2,
        createTime: db.serverDate()
      },
      {
        categoryId: 'CAT-021',
        name: '电磁阀',
        description: '电磁阀组件',
        order: 3,
        parentId: 'CAT-003',
        type: 'component',
        level: 2,
        createTime: db.serverDate()
      },

      // 二级分类：金属加工设备子类
      {
        categoryId: 'CAT-022',
        name: '液压折弯机',
        description: '液压折弯机',
        order: 1,
        parentId: 'CAT-004',
        type: 'component',
        level: 2,
        createTime: db.serverDate()
      },
      {
        categoryId: 'CAT-023',
        name: '数控冲床',
        description: '数控冲床',
        order: 2,
        parentId: 'CAT-004',
        type: 'component',
        level: 2,
        createTime: db.serverDate()
      },

      // 二级分类：焊接设备子类
      {
        categoryId: 'CAT-024',
        name: '氩弧焊机',
        description: '氩弧焊机',
        order: 1,
        parentId: 'CAT-005',
        type: 'component',
        level: 2,
        createTime: db.serverDate()
      },
      {
        categoryId: 'CAT-025',
        name: '点焊机',
        description: '点焊机',
        order: 2,
        parentId: 'CAT-005',
        type: 'component',
        level: 2,
        createTime: db.serverDate()
      },

      // 二级分类：测量仪器子类
      {
        categoryId: 'CAT-026',
        name: '数字万用表',
        description: '数字万用表',
        order: 1,
        parentId: 'CAT-006',
        type: 'component',
        level: 2,
        createTime: db.serverDate()
      },
      {
        categoryId: 'CAT-027',
        name: '红外测温仪',
        description: '红外测温仪',
        order: 2,
        parentId: 'CAT-006',
        type: 'component',
        level: 2,
        createTime: db.serverDate()
      },

      // 二级分类：安装工具子类
      {
        categoryId: 'CAT-028',
        name: '扭矩扳手',
        description: '扭矩扳手',
        order: 1,
        parentId: 'CAT-007',
        type: 'component',
        level: 2,
        createTime: db.serverDate()
      },

      // 二级分类：清洗设备子类
      {
        categoryId: 'CAT-029',
        name: '高压清洗机',
        description: '高压清洗机',
        order: 1,
        parentId: 'CAT-008',
        type: 'component',
        level: 2,
        createTime: db.serverDate()
      },

      // 二级分类：回收设备子类
      {
        categoryId: 'CAT-030',
        name: '冷媒回收机',
        description: '冷媒回收机',
        order: 1,
        parentId: 'CAT-009',
        type: 'component',
        level: 2,
        createTime: db.serverDate()
      },

      // 二级分类：维修工具子类
      {
        categoryId: 'CAT-031',
        name: '套筒扳手组',
        description: '套筒扳手组',
        order: 1,
        parentId: 'CAT-010',
        type: 'component',
        level: 2,
        createTime: db.serverDate()
      }
    ]

    // 先查询现有数据
    const existingData = await db.collection('categories').get()

    // 如果有数据，先删除
    if (existingData.data.length > 0) {
      const ids = existingData.data.map(item => item._id)
      // 分批删除（每次最多20个）
      for (let i = 0; i < ids.length; i += 20) {
        const batchIds = ids.slice(i, i + 20)
        await Promise.all(batchIds.map(id => db.collection('categories').doc(id).remove()))
      }
    }

    // 批量插入设备种类，使用 Promise.all 并发执行
    const batchSize = 10 // 每批处理10个
    for (let i = 0; i < categories.length; i += batchSize) {
      const batch = categories.slice(i, i + batchSize)
      await Promise.all(batch.map(category => {
        return db.collection('categories').add({
          data: category
        })
      }))
    }

    return {
      success: true,
      message: '设备种类初始化成功',
      data: {
        count: categories.length
      }
    }
  } catch (error) {
    console.error('初始化设备种类失败：', error)
    return {
      success: false,
      message: '初始化设备种类失败',
      error: error.message
    }
  }
}
