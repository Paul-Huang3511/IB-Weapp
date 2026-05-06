// utils/storage.js - 本地存储管理工具
const Storage = {
  // 获取任务列表
  getTasks() {
    const tasks = wx.getStorageSync('tasks') || [];
    return tasks;
  },

  // 保存任务列表
  setTasks(tasks) {
    wx.setStorageSync('tasks', tasks);
  },

  // 获取项目列表（IA/EE/CAS等长期项目）
  getProjects() {
    const projects = wx.getStorageSync('projects') || [];
    return projects;
  },

  // 保存项目列表
  setProjects(projects) {
    wx.setStorageSync('projects', projects);
  },

  // 获取CAS记录
  getCASRecords() {
    const records = wx.getStorageSync('cas_records') || [];
    return records;
  },

  // 保存CAS记录
  setCASRecords(records) {
    wx.setStorageSync('cas_records', records);
  },

  // 获取CAS活动
  getCASActivities() {
    const activities = wx.getStorageSync('cas_activities') || [];
    return activities;
  },

  // 保存CAS活动
  setCASActivities(activities) {
    wx.setStorageSync('cas_activities', activities);
  },

  // 获取用户设置
  getSettings() {
    const settings = wx.getStorageSync('settings') || {
      darkMode: false,
      remindTime: 1, // 提前1天提醒
      dailySummary: true,
      weeklyPreview: true
    };
    return settings;
  },

  // 保存用户设置
  setSettings(settings) {
    wx.setStorageSync('settings', settings);
  },

  // 获取用户列表
  getUsers() {
    const users = wx.getStorageSync('users') || [];
    return users;
  },

  // 保存用户列表
  setUsers(users) {
    wx.setStorageSync('users', users);
  },

  // 获取当前登录用户信息
  getUserInfo() {
    const userInfo = wx.getStorageSync('userInfo');
    return userInfo || null;
  },

  // 保存当前登录用户信息
  setUserInfo(userInfo) {
    wx.setStorageSync('userInfo', userInfo);
  },

  // 清除当前登录用户信息（登出）
  clearUserInfo() {
    wx.removeStorageSync('userInfo');
  },

  // 获取登录信息（记住的账号密码）
  getLoginInfo() {
    const loginInfo = wx.getStorageSync('loginInfo');
    return loginInfo || {
      username: '',
      password: '',
      rememberMe: false
    };
  },

  // 保存登录信息（记住的账号密码）
  setLoginInfo(loginInfo) {
    wx.setStorageSync('loginInfo', loginInfo);
  },

  // 生成唯一ID
  generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  },

  // 应用深色模式（辅助函数）
  applyDarkMode(page, fromOnLoad = false) {
    const settings = this.getSettings();
    const darkMode = settings.darkMode || false;

    page.setData({ darkMode });

    // 更新导航栏
    wx.setNavigationBarColor({
      frontColor: darkMode ? '#ffffff' : '#000000',
      backgroundColor: darkMode ? '#1e1e1e' : '#ffffff',
      animation: {
        duration: 0,
        timingFunc: 'easeIn'
      }
    });
  },

  // 触发所有页面的深色模式更新（用于设置页面切换后）
  updateDarkModeForAllPages() {
    const settings = this.getSettings();
    const darkMode = settings.darkMode || false;

    // 更新导航栏
    wx.setNavigationBarColor({
      frontColor: darkMode ? '#ffffff' : '#000000',
      backgroundColor: darkMode ? '#1e1e1e' : '#ffffff',
      animation: {
        duration: 0,
        timingFunc: 'easeIn'
      }
    });

    // 更新所有页面的 darkMode 状态
    const pages = getCurrentPages();
    pages.forEach(page => {
      if (page && page.setData) {
        page.setData({ darkMode });
      }
    });
  }
};

module.exports = Storage;
