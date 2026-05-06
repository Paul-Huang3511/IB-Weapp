// pages/cas/cas.js
const Storage = require('../../utils/storage');

Page({
  data: {
    activities: [],
    filteredActivities: [],
    filterType: 'all',
    totalHours: 0,
    activityCount: 0,
    completedCount: 0,
    darkMode: false,
    userInfo: null,
    avatarText: ''
  },

  onLoad() {
    this.checkLogin();
    Storage.applyDarkMode(this, true);
    this.loadActivities();
  },

  onShow() {
    this.loadUserInfo();
    this.loadActivities();
  },

  checkLogin() {
    const userInfo = Storage.getUserInfo();
    if (!userInfo || !userInfo.isLoggedIn) {
      wx.reLaunch({
        url: '/pages/login/login'
      });
      return;
    }
    this.setData({ userInfo, avatarText: (userInfo.nickname || userInfo.username)[0] });
  },

  loadUserInfo() {
    const userInfo = Storage.getUserInfo();
    if (userInfo) {
      this.setData({
        userInfo,
        avatarText: (userInfo.nickname || userInfo.username)[0]
      });
    }
  },

  loadSettings() {
    const settings = Storage.getSettings();
    this.setData({
      darkMode: settings.darkMode
    });
    wx.setNavigationBarColor({
      frontColor: settings.darkMode ? '#ffffff' : '#000000',
      backgroundColor: settings.darkMode ? '#1e1e1e' : '#ffffff'
    });
  },

  loadActivities() {
    const activities = Storage.getCASActivities() || [];

    // 计算统计数据
    const totalHours = activities.reduce((sum, a) => sum + (a.duration || 0), 0);
    const activityCount = activities.length;
    const completedCount = activities.filter(a => a.completed).length;

    // 根据筛选类型过滤
    const { filterType } = this.data;
    let filteredActivities = activities;
    if (filterType !== 'all') {
      filteredActivities = activities.filter(a => a.type === filterType);
    }

    // 按日期降序排列
    filteredActivities.sort((a, b) => new Date(b.date) - new Date(a.date));

    this.setData({
      activities,
      filteredActivities,
      totalHours,
      activityCount,
      completedCount
    });
  },

  getTypeLabel(type) {
    const labels = {
      creativity: '创造',
      activity: '行动',
      service: '服务'
    };
    return labels[type] || type;
  },

  onFilterChange(e) {
    const filterType = e.currentTarget.dataset.type;
    this.setData({ filterType }, () => {
      this.loadActivities();
    });
  },

  onActivityTap(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/cas-detail/cas-detail?id=${id}`
    });
  },

  onAddActivity() {
    wx.navigateTo({
      url: '/pages/cas-edit/cas-edit'
    });
  },

  onDeleteActivity(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这个 CAS 活动吗？',
      success: (res) => {
        if (res.confirm) {
          const activities = this.data.activities.filter(a => a.id !== id);
          Storage.setCASActivities(activities);
          this.loadActivities();
          wx.showToast({
            title: '已删除',
            icon: 'success'
          });
        }
      }
    });
  }
});
