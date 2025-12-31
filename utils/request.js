/**
 * 封装云函数请求
 */
const { callCloudFunction } = require('./util.js')

/**
 * 通用云函数调用
 */
async function requestCloudFunction(functionName, data = {}) {
  try {
    const result = await callCloudFunction(functionName, data)
    return result
  } catch (error) {
    console.error(`调用云函数 ${functionName} 失败：`, error)
    return {
      success: false,
      message: error.errMsg || '请求失败，请重试',
      error: error
    }
  }
}

module.exports = {
  requestCloudFunction
}
