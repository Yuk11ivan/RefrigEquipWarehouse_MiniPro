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

    // 先获取当前货物数量，用于生成 goodsId
    const countResult = await db.collection('goods').count()
    const baseCount = countResult.total

    // 定义设备数据（按照新分类结构）
    const goodsData = [
      // 核心制冷系统设备
      {
        name: '压缩机',
        categoryId: 'CAT-011',
        categoryName: '压缩机',
        spec: '品牌：谷轮/型号：ZR61KC-TFD',
        unit: '台',
        stock: 5,
        minStock: 2,
        price: 3200,
        description: '谷轮涡旋压缩机，适用于大型冷库制冷系统',
        location: '仓库A区-01',
        createTime: db.serverDate(),
        updateTime: db.serverDate()
      },
      {
        name: '冷凝器',
        categoryId: 'CAT-012',
        categoryName: '冷凝器',
        spec: '品牌：格力/型号：KFR-120LW',
        unit: '台',
        stock: 8,
        minStock: 3,
        price: 1800,
        description: '风冷式冷凝器，散热面积大，制冷效率高',
        location: '仓库A区-02',
        createTime: db.serverDate(),
        updateTime: db.serverDate()
      },
      {
        name: '蒸发器',
        categoryId: 'CAT-013',
        categoryName: '蒸发器',
        spec: '品牌：海尔/型号：HFS-150',
        unit: '台',
        stock: 6,
        minStock: 2,
        price: 2100,
        description: '翅片式蒸发器，换热效率高，耐腐蚀',
        location: '仓库A区-03',
        createTime: db.serverDate(),
        updateTime: db.serverDate()
      },
      {
        name: '膨胀阀',
        categoryId: 'CAT-014',
        categoryName: '膨胀阀',
        spec: '品牌：丹佛斯/型号：TGE12',
        unit: '个',
        stock: 15,
        minStock: 5,
        price: 450,
        description: '电子膨胀阀，精确控制制冷剂流量',
        location: '仓库A区-04',
        createTime: db.serverDate(),
        updateTime: db.serverDate()
      },
      {
        name: '储液器',
        categoryId: 'CAT-015',
        categoryName: '储液器',
        spec: '品牌：三花/型号：SHF-20',
        unit: '个',
        stock: 10,
        minStock: 4,
        price: 680,
        description: '储液器，缓冲系统压力波动',
        location: '仓库A区-05',
        createTime: db.serverDate(),
        updateTime: db.serverDate()
      },

      // 送风系统设备 - 风叶
      {
        name: '轴流风叶',
        categoryId: 'CAT-016',
        categoryName: '风叶',
        spec: '材质：铝合金/直径：800mm',
        unit: '个',
        stock: 20,
        minStock: 8,
        price: 320,
        description: '铝合金材质轴流风叶，耐腐蚀，低噪音',
        location: '仓库B区-01',
        createTime: db.serverDate(),
        updateTime: db.serverDate()
      },
      {
        name: '离心风叶',
        categoryId: 'CAT-016',
        categoryName: '风叶',
        spec: '材质：镀锌钢板/直径：600mm',
        unit: '个',
        stock: 18,
        minStock: 6,
        price: 280,
        description: '镀锌钢板离心风叶，强度高，使用寿命长',
        location: '仓库B区-02',
        createTime: db.serverDate(),
        updateTime: db.serverDate()
      },
      {
        name: '塑料风叶',
        categoryId: 'CAT-016',
        categoryName: '风叶',
        spec: '材质：工程塑料/直径：500mm',
        unit: '个',
        stock: 25,
        minStock: 10,
        price: 180,
        description: '工程塑料风叶，重量轻，防腐蚀',
        location: '仓库B区-03',
        createTime: db.serverDate(),
        updateTime: db.serverDate()
      },

      // 送风系统设备 - 风机
      {
        name: '轴流风机',
        categoryId: 'CAT-017',
        categoryName: '风机',
        spec: '功率：750W/风量：8000m³/h',
        unit: '台',
        stock: 12,
        minStock: 4,
        price: 850,
        description: '三相轴流风机，大风量，适合大型冷库',
        location: '仓库B区-04',
        createTime: db.serverDate(),
        updateTime: db.serverDate()
      },
      {
        name: '离心风机',
        categoryId: 'CAT-017',
        categoryName: '风机',
        spec: '功率：550W/风量：5000m³/h',
        unit: '台',
        stock: 15,
        minStock: 5,
        price: 680,
        description: '离心风机，静压高，适合远距离送风',
        location: '仓库B区-05',
        createTime: db.serverDate(),
        updateTime: db.serverDate()
      },
      {
        name: '防爆风机',
        categoryId: 'CAT-017',
        categoryName: '风机',
        spec: '功率：370W/防爆等级：ExdIICT4',
        unit: '台',
        stock: 8,
        minStock: 3,
        price: 1200,
        description: '防爆型离心风机，适用于特殊环境',
        location: '仓库B区-06',
        createTime: db.serverDate(),
        updateTime: db.serverDate()
      },

      // 送风系统设备 - 风口
      {
        name: '球形喷口',
        categoryId: 'CAT-018',
        categoryName: '风口',
        spec: '规格：φ400mm/材质：铝合金',
        unit: '个',
        stock: 22,
        minStock: 8,
        price: 380,
        description: '球形可调喷口，风向可360°调节',
        location: '仓库B区-07',
        createTime: db.serverDate(),
        updateTime: db.serverDate()
      },
      {
        name: '散流器',
        categoryId: 'CAT-018',
        categoryName: '风口',
        spec: '规格：300×300mm/材质：镀锌钢板',
        unit: '个',
        stock: 30,
        minStock: 12,
        price: 150,
        description: '方形散流器，出风均匀，安装简便',
        location: '仓库B区-08',
        createTime: db.serverDate(),
        updateTime: db.serverDate()
      },
      {
        name: '条形风口',
        categoryId: 'CAT-018',
        categoryName: '风口',
        spec: '规格：1200×100mm/材质：铝合金',
        unit: '个',
        stock: 28,
        minStock: 10,
        price: 220,
        description: '长条形风口，适合大面积均匀送风',
        location: '仓库B区-09',
        createTime: db.serverDate(),
        updateTime: db.serverDate()
      },

      // 控制系统设备 - 温控器
      {
        name: '数字温控器',
        categoryId: 'CAT-019',
        categoryName: '温控器',
        spec: '品牌：E+V/型号：CT-800',
        unit: '台',
        stock: 25,
        minStock: 10,
        price: 420,
        description: '高精度数字温控器，精度±0.5℃',
        location: '仓库C区-01',
        createTime: db.serverDate(),
        updateTime: db.serverDate()
      },
      {
        name: '智能温控器',
        categoryId: 'CAT-019',
        categoryName: '温控器',
        spec: '品牌：丹佛斯/型号：AK-CC55',
        unit: '台',
        stock: 18,
        minStock: 6,
        price: 680,
        description: '带RS485通讯的智能温控器，可联网控制',
        location: '仓库C区-02',
        createTime: db.serverDate(),
        updateTime: db.serverDate()
      },
      {
        name: '机械式温控器',
        categoryId: 'CAT-019',
        categoryName: '温控器',
        spec: '品牌：江森/型号：A19ABC',
        unit: '台',
        stock: 35,
        minStock: 15,
        price: 280,
        description: '机械式温控器，结构简单，可靠性高',
        location: '仓库C区-03',
        createTime: db.serverDate(),
        updateTime: db.serverDate()
      },

      // 控制系统设备 - 压力控制器
      {
        name: '高压压力控制器',
        categoryId: 'CAT-020',
        categoryName: '压力控制器',
        spec: '品牌：丹佛斯/型号：KP35',
        unit: '个',
        stock: 12,
        minStock: 4,
        price: 380,
        description: '高压压力控制器，调节范围2-16bar',
        location: '仓库C区-04',
        createTime: db.serverDate(),
        updateTime: db.serverDate()
      },
      {
        name: '低压压力控制器',
        categoryId: 'CAT-020',
        categoryName: '压力控制器',
        spec: '品牌：丹佛斯/型号：KP15',
        unit: '个',
        stock: 15,
        minStock: 5,
        price: 320,
        description: '低压压力控制器，调节范围-0.5-6bar',
        location: '仓库C区-05',
        createTime: db.serverDate(),
        updateTime: db.serverDate()
      },

      // 控制系统设备 - 电磁阀
      {
        name: '电磁膨胀阀',
        categoryId: 'CAT-021',
        categoryName: '电磁阀',
        spec: '品牌：丹佛斯/型号：ETS12',
        unit: '个',
        stock: 20,
        minStock: 8,
        price: 520,
        description: '电磁膨胀阀，精确控制制冷剂流量',
        location: '仓库C区-06',
        createTime: db.serverDate(),
        updateTime: db.serverDate()
      },
      {
        name: '电磁截止阀',
        categoryId: 'CAT-021',
        categoryName: '电磁阀',
        spec: '品牌：三花/型号：SCE02',
        unit: '个',
        stock: 18,
        minStock: 6,
        price: 280,
        description: '电磁截止阀，用于制冷剂管路控制',
        location: '仓库C区-07',
        createTime: db.serverDate(),
        updateTime: db.serverDate()
      },

      // 金属加工设备
      {
        name: '液压折弯机',
        categoryId: 'CAT-022',
        categoryName: '液压折弯机',
        spec: '型号：WC67Y-100T/3200',
        unit: '台',
        stock: 2,
        minStock: 1,
        price: 85000,
        description: '100吨液压折弯机，加工长度3.2米',
        location: '车间A-01',
        createTime: db.serverDate(),
        updateTime: db.serverDate()
      },
      {
        name: '数控冲床',
        categoryId: 'CAT-023',
        categoryName: '数控冲床',
        spec: '型号：J21-63T',
        unit: '台',
        stock: 3,
        minStock: 1,
        price: 120000,
        description: '63吨数控冲床，定位精度±0.1mm',
        location: '车间A-02',
        createTime: db.serverDate(),
        updateTime: db.serverDate()
      },

      // 焊接设备
      {
        name: '氩弧焊机',
        categoryId: 'CAT-024',
        categoryName: '氩弧焊机',
        spec: '型号：WS-400',
        unit: '台',
        stock: 5,
        minStock: 2,
        price: 12500,
        description: '400A氩弧焊机，适用于不锈钢焊接',
        location: '车间A-03',
        createTime: db.serverDate(),
        updateTime: db.serverDate()
      },
      {
        name: '点焊机',
        categoryId: 'CAT-025',
        categoryName: '点焊机',
        spec: '型号：DN-35',
        unit: '台',
        stock: 4,
        minStock: 1,
        price: 8800,
        description: '35KVA点焊机，适用于薄板焊接',
        location: '车间A-04',
        createTime: db.serverDate(),
        updateTime: db.serverDate()
      },

      // 测量仪器
      {
        name: '数字万用表',
        categoryId: 'CAT-026',
        categoryName: '数字万用表',
        spec: '型号：Fluke 87V',
        unit: '台',
        stock: 12,
        minStock: 4,
        price: 2800,
        description: '福禄克工业级万用表，精度高，耐用',
        location: '工具房A-02',
        createTime: db.serverDate(),
        updateTime: db.serverDate()
      },
      {
        name: '红外测温仪',
        categoryId: 'CAT-027',
        categoryName: '红外测温仪',
        spec: '型号：HT-8839',
        unit: '台',
        stock: 18,
        minStock: 6,
        price: 580,
        description: '红外测温仪，测量范围-50℃~550℃',
        location: '工具房A-03',
        createTime: db.serverDate(),
        updateTime: db.serverDate()
      },

      // 安装工具
      {
        name: '扭矩扳手',
        categoryId: 'CAT-028',
        categoryName: '扭矩扳手',
        spec: '规格：10-100Nm',
        unit: '把',
        stock: 15,
        minStock: 5,
        price: 350,
        description: '预置式扭矩扳手，精度等级4级',
        location: '工具房A-01',
        createTime: db.serverDate(),
        updateTime: db.serverDate()
      },

      // 清洗设备
      {
        name: '高压清洗机',
        categoryId: 'CAT-029',
        categoryName: '高压清洗机',
        spec: '压力：150bar/流量：600L/h',
        unit: '台',
        stock: 8,
        minStock: 3,
        price: 3200,
        description: '工业级高压清洗机，用于设备清洗保养',
        location: '工具房B-03',
        createTime: db.serverDate(),
        updateTime: db.serverDate()
      },

      // 回收设备
      {
        name: '冷媒回收机',
        categoryId: 'CAT-030',
        categoryName: '冷媒回收机',
        spec: '型号：RH-200',
        unit: '台',
        stock: 6,
        minStock: 2,
        price: 8800,
        description: '冷媒回收机，支持R22/R404A等多种制冷剂',
        location: '工具房B-02',
        createTime: db.serverDate(),
        updateTime: db.serverDate()
      },

      // 维修工具
      {
        name: '套筒扳手组',
        categoryId: 'CAT-031',
        categoryName: '套筒扳手组',
        spec: '规格：8-32mm/32件套',
        unit: '套',
        stock: 20,
        minStock: 8,
        price: 680,
        description: '含公制/英制套筒，棘轮扳手',
        location: '工具房B-01',
        createTime: db.serverDate(),
        updateTime: db.serverDate()
      }
    ]

    // 查询现有数据
    const existingData = await db.collection('goods').get()

    // 如果有数据，先删除
    if (existingData.data.length > 0) {
      const ids = existingData.data.map(item => item._id)
      // 分批删除（每次最多20个）
      for (let i = 0; i < ids.length; i += 20) {
        const batchIds = ids.slice(i, i + 20)
        await Promise.all(batchIds.map(id => db.collection('goods').doc(id).remove()))
      }
    }

    // 批量插入设备数据，使用 Promise.all 并发执行提高效率
    const batchSize = 5 // 每批处理5个，避免单个请求过大
    for (let i = 0; i < goodsData.length; i += batchSize) {
      const batch = goodsData.slice(i, i + batchSize)
      
      // 并发插入当前批次
      await Promise.all(batch.map((goods, index) => {
        const goodsId = `LGJ-${String(baseCount + i + index + 1).padStart(3, '0')}`
        return db.collection('goods').add({
          data: {
            ...goods,
            goodsId
          }
        })
      }))
    }

    return {
      success: true,
      message: '设备数据初始化成功',
      data: {
        count: goodsData.length
      }
    }
  } catch (error) {
    console.error('初始化设备数据失败：', error)
    return {
      success: false,
      message: '初始化设备数据失败',
      error: error.message
    }
  }
}
