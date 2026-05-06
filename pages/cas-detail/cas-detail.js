// pages/cas-detail/cas-detail.js
const Storage = require('../../utils/storage');

Page({
  data: {
    activityId: '',
    activity: null,
    darkMode: false
  },

  onLoad(options) {
    Storage.applyDarkMode(this, true);

    if (options.id) {
      this.setData({ activityId: options.id });
      this.loadActivity();
    }
  },

  loadActivity() {
    const activities = Storage.getCASActivities() || [];
    const activity = activities.find(a => a.id === this.data.activityId);

    if (activity) {
      this.setData({ activity });
    }
  },

  getTypeLabel(type) {
    const labels = {
      creativity: '创造',
      activity: '行动',
      service: '服务'
    };
    return labels[type] || type;
  },

  formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  },

  onBack() {
    wx.navigateBack();
  },

  onEdit() {
    wx.navigateTo({
      url: `/pages/cas-edit/cas-edit?id=${this.data.activityId}`
    });
  }
});
