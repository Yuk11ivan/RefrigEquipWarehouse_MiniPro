// pages/login/login.js
const app = getApp()

Page({
  data: {},

  onLoad() {
    // 检查是否已登录
    if (app.globalData.isLoggedIn) {
      wx.reLaunch({
        url: '/pages/index/index'
      })
    }
  },

  // 获取用户信息
  handleGetUserInfo(e) {
    if (e.detail.userInfo) {
      // 用户同意授权
      this.doLogin(e.detail.userInfo)
    } else {
      // 用户拒绝授权
      wx.showToast({
        title: '需要授权才能使用',
        icon: 'none'
      })
    }
  },

  // 执行登录
  doLogin(userInfo) {
    wx.showLoading({
      title: '登录中...'
    })

    // 获取 openid
    wx.cloud.callFunction({
      name: 'login',
      data: {}
    }).then(res => {
      console.log('云函数返回结果：', res)
      
      if (!res.result || !res.result.openid) {
        wx.hideLoading()
        wx.showToast({
          title: '获取用户信息失败',
          icon: 'none'
        })
        return
      }

      const openid = res.result.openid
      console.log('获取到 openid：', openid)
      
      // 保存用户信息
      app.updateUserInfo(userInfo)
      app.updateOpenid(openid)
      console.log('用户信息已保存到全局')

      // 存储用户信息到云数据库
      wx.cloud.database().collection('users').where({
        openid
      }).get().then(res => {
        if (res.data.length === 0) {
          // 新用户，添加到数据库
          console.log('新用户，添加到数据库')
          return wx.cloud.database().collection('users').add({
            data: {
              openid,
              nickName: userInfo.nickName,
              avatarUrl: userInfo.avatarUrl,
              createTime: new Date()
            }
          })
        } else {
          console.log('用户已存在')
          return Promise.resolve()
        }
      }).then(() => {
        wx.hideLoading()
        wx.showToast({
          title: '登录成功',
          icon: 'success'
        })

        console.log('准备跳转到首页')
        // 使用 reLaunch 重新启动到首页
        wx.reLaunch({
          url: '/pages/index/index',
          success: () => {
            console.log('跳转成功')
          },
          fail: (err) => {
            console.error('跳转失败：', err)
          }
        })
      }).catch(err => {
        console.error('保存用户信息失败：', err)
        // 即使数据库操作失败，也允许登录
        wx.hideLoading()
        wx.showToast({
          title: '登录成功',
          icon: 'success'
        })
        
        console.log('数据库失败，准备跳转到首页')
        // 使用 reLaunch 重新启动到首页
        wx.reLaunch({
          url: '/pages/index/index',
          success: () => {
            console.log('跳转成功')
          },
          fail: (err) => {
            console.error('跳转失败：', err)
          }
        })
      })
    }).catch(err => {
      wx.hideLoading()
      wx.showToast({
        title: '登录失败，请重试',
        icon: 'none'
      })
      console.error('登录失败：', err)
    })
  }
})
