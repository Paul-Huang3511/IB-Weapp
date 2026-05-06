// pages/settings/settings.js
const Storage = require('../../utils/storage');

Page({
  data: {
    darkMode: false,
    remindTime: 1,
    remindTimeIndex: 0,
    dailySummary: true,
    weeklyPreview: true,
    userInfo: {},
    remindOptions: [
      { value: 1, label: '提前1天' },
      { value: 3, label: '提前3天' },
      { value: 7, label: '提前1周' }
    ],
    remindTimeLabel: '提前1天'
  },

  onLoad() {
    Storage.applyDarkMode(this, true);
    this.loadSettings();
    this.loadUserInfo();
  },

  onShow() {
    this.loadUserInfo();
  },

  loadSettings() {
    const settings = Storage.getSettings();
    const remindTime = settings.remindTime || 1;
    const remindTimeIndex = this.data.remindOptions.findIndex(item => item.value === remindTime);
    const remindTimeLabel = this.data.remindOptions[remindTimeIndex]?.label || '提前1天';

    this.setData({
      darkMode: settings.darkMode,
      remindTime,
      remindTimeIndex,
      dailySummary: settings.dailySummary,
      weeklyPreview: settings.weeklyPreview,
      remindTimeLabel
    });
  },

  loadUserInfo() {
    const userInfo = Storage.getUserInfo();
    if (userInfo) {
      this.setData({ userInfo });
    }
  },

  onDarkModeChange(e) {
    const darkMode = e.detail.value;
    this.setData({ darkMode });

    const settings = Storage.getSettings();
    settings.darkMode = darkMode;
    Storage.setSettings(settings);

    // 更新所有已打开的页面
    Storage.updateDarkModeForAllPages();

    wx.showToast({
      title: darkMode ? '已开启深色模式' : '已关闭深色模式',
      icon: 'success'
    });
  },

  onRemindTimeChange(e) {
    const index = e.detail.value;
    const remindTime = this.data.remindOptions[index].value;
    const remindTimeLabel = this.data.remindOptions[index].label;
    
    this.setData({ 
      remindTime,
      remindTimeIndex: index,
      remindTimeLabel
    });
    
    const settings = Storage.getSettings();
    settings.remindTime = remindTime;
    Storage.setSettings(settings);

    wx.showToast({
      title: '提醒设置已更新',
      icon: 'success'
    });
  },

  onDailySummaryChange(e) {
    const dailySummary = e.detail.value;
    this.setData({ dailySummary });
    
    const settings = Storage.getSettings();
    settings.dailySummary = dailySummary;
    Storage.setSettings(settings);
  },

  onWeeklyPreviewChange(e) {
    const weeklyPreview = e.detail.value;
    this.setData({ weeklyPreview });
    
    const settings = Storage.getSettings();
    settings.weeklyPreview = weeklyPreview;
    Storage.setSettings(settings);
  },

  onClearData() {
    wx.showModal({
      title: '清空所有数据',
      content: '确定要清空所有任务和项目数据吗？此操作不可恢复。',
      confirmText: '清空',
      confirmColor: '#e74c3c',
      success: (res) => {
        if (res.confirm) {
          wx.showModal({
            title: '再次确认',
            content: '数据清空后将无法恢复，确定继续？',
            confirmText: '确定清空',
            confirmColor: '#e74c3c',
            success: (res2) => {
              if (res2.confirm) {
                wx.clearStorageSync();
                wx.showToast({
                  title: '数据已清空',
                  icon: 'success'
                });
                setTimeout(() => {
                  wx.reLaunch({
                    url: '/pages/login/login'
                  });
                }, 1500);
              }
            }
          });
        }
      }
    });
  },

  onLogout() {
    wx.showModal({
      title: '退出登录',
      content: '确定要退出登录吗？',
      confirmText: '退出',
      confirmColor: '#e74c3c',
      success: (res) => {
        if (res.confirm) {
          Storage.clearUserInfo();
          wx.showToast({
            title: '已退出登录',
            icon: 'success'
          });
          setTimeout(() => {
            wx.reLaunch({
              url: '/pages/login/login'
            });
          }, 1000);
        }
      }
    });
  },

  onExportData() {
    const tasks = Storage.getTasks();
    const projects = Storage.getProjects();
    const settings = Storage.getSettings();

    const data = {
      tasks,
      projects,
      settings,
      exportDate: new Date().toISOString()
    };

    wx.setClipboardData({
      data: JSON.stringify(data),
      success: () => {
        wx.showToast({
          title: '数据已复制到剪贴板',
          icon: 'success'
        });
      }
    });
  },

  onImportData() {
    wx.showModal({
      title: '导入数据',
      content: '请将之前导出的数据粘贴到剪贴板',
      editable: false,
      confirmText: '从剪贴板导入',
      success: (res) => {
        if (res.confirm) {
          wx.getClipboardData({
            success: (clipboardRes) => {
              try {
                const data = JSON.parse(clipboardRes.data);

                if (data.tasks) {
                  Storage.setTasks(data.tasks);
                }
                if (data.projects) {
                  Storage.setProjects(data.projects);
                }
                if (data.settings) {
                  Storage.setSettings(data.settings);
                }

                wx.showToast({
                  title: '数据导入成功',
                  icon: 'success'
                });

                setTimeout(() => {
                  wx.reLaunch({
                    url: '/pages/daily/daily'
                  });
                }, 1500);
              } catch (e) {
                wx.showToast({
                  title: '数据格式错误',
                  icon: 'none'
                });
              }
            }
          });
        }
      }
    });
  }
});
