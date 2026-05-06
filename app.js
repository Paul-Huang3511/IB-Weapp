// app.js
const Storage = require('./utils/storage');

App({
  onLaunch() {
    console.log('IB日程管理小程序启动');
    
    // 初始化默认设置
    const settings = Storage.getSettings();
    wx.setNavigationBarColor({
      frontColor: settings.darkMode ? '#ffffff' : '#000000',
      backgroundColor: settings.darkMode ? '#1e1e1e' : '#ffffff'
    });
  }
})
