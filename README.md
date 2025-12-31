# 制冷设备仓库管理小程序

一款专为制冷设备行业设计的轻量级库存管理小程序，支持二级分类体系、出入库管理和多维度数据统计。

## 功能特性

- ✅ **货物管理**：完整的增删改查功能，支持关键词搜索和分类筛选
- ✅ **设备分类**：二级分类体系（一级分类+设备组件）
- ✅ **出入库管理**：标准化的入库/出库流程，记录可追溯
- ✅ **库存统计**：
  - 总览：整体库存概览
  - 一级分类：按系统分类统计
  - 设备品类：按二级分类统计（支持筛选）
  - 排行榜：库存量Top10
- ✅ **数据管理**：数据检查与修复功能

## 技术栈

- **前端框架**：微信小程序原生开发
- **UI组件**：TDesign Mini Program v1.12.0
- **后端服务**：微信云开发（云函数 + 云数据库）
- **开发语言**：JavaScript

## 快速开始

### 环境要求

- Node.js 14.0+
- 微信开发者工具（最新稳定版）
- 微信云开发环境

### 安装依赖

```bash
npm install
```

### 云函数部署

1. 在微信开发者工具中打开项目
2. 右键点击 `cloudfunctions/` 下的每个云函数文件夹
3. 选择"上传并部署：云端安装依赖"

### 数据库初始化

创建以下数据库集合：

- `users` - 用户表
- `goods` - 货物表
- `categories` - 设备种类表
- `stock_records` - 出入库记录表

### 初始化数据

在小程序"我的"页面可以：
- 初始化设备数据（标准制冷设备列表）
- 初始化设备分类（标准分类体系）

## 项目结构

```
miniprogram/
├── pages/              # 页面
│   ├── login/          # 登录页
│   ├── index/          # 首页
│   ├── goods/          # 货物管理
│   ├── inStock/        # 入库管理
│   ├── outStock/       # 出库管理
│   ├── statistics/     # 库存统计
│   └── mine/           # 我的
├── cloudfunctions/      # 云函数
│   ├── login/          # 用户登录
│   ├── getGoods/       # 获取货物
│   ├── addGoods/       # 新增货物
│   ├── updateGoods/    # 更新货物
│   ├── deleteGoods/     # 删除货物
│   ├── initGoods/      # 初始化货物
│   ├── clearAllGoods/  # 清空货物
│   ├── getCategories/  # 获取分类
│   ├── addCategory/    # 新增分类
│   ├── updateCategory/ # 更新分类
│   ├── deleteCategory/ # 删除分类
│   ├── initCategories/ # 初始化分类
│   ├── inStock/       # 入库
│   ├── outStock/      # 出库
│   ├── getStockRecord/ # 获取记录
│   ├── getStockStats/  # 库存统计
│   ├── checkData/      # 检查数据
│   └── fixGoodsData/   # 修复数据
├── utils/             # 工具函数
│   ├── api.js         # API接口
│   ├── request.js     # 请求封装
│   └── util.js        # 工具函数
├── assets/            # 静态资源
├── app.js/app.json/app.wxss  # 全局配置
└── package.json       # 依赖配置
```

## 文档

- [开发指南](../开发指南.md) - 详细的开发文档
- [产品需求PRD](../产品需求PRD.md) - 产品需求文档

## 数据库结构

### goods（货物表）

```json
{
  "_id": "文档ID",
  "goodsId": "货物ID",
  "name": "货物名称",
  "spec": "规格",
  "unit": "单位",
  "stock": "库存数量",
  "categoryId": "设备种类ID",
  "createTime": "创建时间",
  "updateTime": "更新时间"
}
```

### categories（设备种类表）

```json
{
  "_id": "文档ID",
  "categoryId": "种类ID",
  "name": "种类名称",
  "description": "描述",
  "level": 1,           // 1:一级分类 2:二级分类
  "parentId": "父分类ID",  // 二级分类必填
  "type": "system",        // system:系统分类 component:设备组件
  "order": 1,            // 排序
  "createTime": "创建时间"
}
```

### stock_records（出入库记录表）

```json
{
  "_id": "文档ID",
  "recordId": "记录ID",
  "type": "in/out",        // in:入库 out:出库
  "goodsId": "货物ID",
  "goodsName": "货物名称",
  "spec": "规格",
  "quantity": "数量",
  "unit": "单位",
  "operator": "操作人",
  "createTime": "操作时间"
}
```

## 核心功能说明

### 设备品类统计优化

设备品类统计图表支持以下特性：

1. **按一级分类筛选**：选择一级分类后，只显示该分类下的二级分类数据
2. **分类名称显示**：
   - 饼图：在标签下方显示所属一级分类名称
   - 柱状图：在X轴标签下方显示所属一级分类名称
3. **空数据提示**：
   - 选择"全部分类"时显示"暂无数据"
   - 选择特定分类时显示"该分类下暂无设备品类数据"

### 数据检查与修复

- **检查内容**：
  - 货物总数统计
  - 有效分类统计
  - 无效分类统计（分类ID不存在）
  - 无分类统计（未关联分类）

- **修复功能**：
  - 自动匹配正确的分类ID
  - 根据分类名称进行匹配
  - 生成修复报告

## 屏幕截图

![首页](assets/screenshots/home.png)
![货物管理](assets/screenshots/goods.png)
![库存统计](assets/screenshots/statistics.png)

## 版本历史

### v1.0.0 (2024-12-28)

- 初始版本发布
- 实现完整的库存管理功能
- 支持二级分类体系（一级分类、二级分类）
- 实现出入库管理
- 实现多维度库存统计（总览、一级分类、设备品类、排行榜）
- 优化设备品类统计图表，支持按一级分类筛选并显示分类名称
- 添加数据检查和修复功能

## 许可证

MIT License

## 联系方式

- 项目地址：https://github.com/Yuk11ivan/Inventory-Management-miniprogram
- 问题反馈：[Issues](https://github.com/Yuk11ivan/Inventory-Management-miniprogram/issues)
