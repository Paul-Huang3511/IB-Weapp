// pages/cas-edit/cas-edit.js
const Storage = require('../../utils/storage');
const DateUtils = require('../../utils/date');

Page({
  data: {
    activityId: '',
    formData: {
      title: '',
      type: 'creativity',
      date: DateUtils.formatDate(new Date()),
      duration: '',
      description: '',
      learning: '',
      completed: false
    },
    typeOptions: [
      { value: 'creativity', label: '创造 (Creativity)' },
      { value: 'activity', label: '行动 (Activity)' },
      { value: 'service', label: '服务 (Service)' }
    ],
    typeIndex: 0,
    darkMode: false
  },

  onLoad(options) {
    Storage.applyDarkMode(this, true);

    if (options.id) {
      this.loadActivity(options.id);
    }
  },

  loadActivity(id) {
    const activities = Storage.getCASActivities() || [];
    const activity = activities.find(a => a.id === id);

    if (activity) {
      const typeIndex = this.data.typeOptions.findIndex(t => t.value === activity.type);
      this.setData({
        activityId: id,
        formData: {
          title: activity.title,
          type: activity.type,
          date: activity.date,
          duration: activity.duration,
          description: activity.description || '',
          learning: activity.learning || '',
          completed: activity.completed
        },
        typeIndex
      });
    }
  },

  onInputChange(e) {
    const field = e.currentTarget.dataset.field;
    const value = e.detail.value;
    this.setData({
      [`formData.${field}`]: value
    });
  },

  onTypeChange(e) {
    const index = e.detail.value;
    const type = this.data.typeOptions[index].value;
    this.setData({
      typeIndex: index,
      'formData.type': type
    });
  },

  onDateChange(e) {
    this.setData({
      'formData.date': e.detail.value
    });
  },

  onCompletedChange(e) {
    this.setData({
      'formData.completed': e.detail.value
    });
  },

  onSubmit(e) {
    const { formData, activityId } = this.data;

    // 验证必填字段
    if (!formData.title.trim()) {
      wx.showToast({
        title: '请输入活动名称',
        icon: 'none'
      });
      return;
    }

    if (!formData.duration) {
      wx.showToast({
        title: '请输入活动时长',
        icon: 'none'
      });
      return;
    }

    const activities = Storage.getCASActivities() || [];
    const now = new Date().toISOString();

    if (activityId) {
      // 编辑现有活动
      const index = activities.findIndex(a => a.id === activityId);
      if (index !== -1) {
        activities[index] = {
          ...activities[index],
          ...formData,
          updatedAt: now
        };
      }
    } else {
      // 添加新活动
      const newActivity = {
        id: Date.now().toString(),
        ...formData,
        createdAt: now,
        updatedAt: now
      };
      activities.push(newActivity);
    }

    Storage.setCASActivities(activities);

    wx.showToast({
      title: activityId ? '已更新' : '已添加',
      icon: 'success'
    });

    setTimeout(() => {
      wx.navigateBack();
    }, 1500);
  },

  onCancel() {
    wx.navigateBack();
  }
});
