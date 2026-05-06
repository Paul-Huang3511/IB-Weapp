// pages/reminder/reminder.js
const Storage = require('../../utils/storage');

Page({
  data: {
    remindTime: 1,
    remindTimeIndex: 0,
    remindTimeLabel: '提前1天',
    reminderTime: '08:00',
    dailySummary: true,
    weeklyPreview: true,
    projectReminder: true,
    casReminder: true,
    highPriorityReminder: true,
    overdueReminder: true,
    soundReminder: true,
    vibrateReminder: true,
    darkMode: false,
    remindOptions: [
      { value: 1, label: '提前1天' },
      { value: 3, label: '提前3天' },
      { value: 7, label: '提前1周' }
    ]
  },

  onLoad() {
    Storage.applyDarkMode(this, true);
    this.loadSettings();
  },

  loadSettings() {
    const settings = Storage.getSettings();

    const remindTime = settings.remindTime || 1;
    const remindTimeIndex = this.data.remindOptions.findIndex(item => item.value === remindTime);
    const remindTimeLabel = this.data.remindOptions[remindTimeIndex]?.label || '提前1天';

    this.setData({
      darkMode: settings.darkMode || false,
      remindTime,
      remindTimeIndex,
      remindTimeLabel,
      reminderTime: settings.reminderTime || '08:00',
      dailySummary: settings.dailySummary !== undefined ? settings.dailySummary : true,
      weeklyPreview: settings.weeklyPreview !== undefined ? settings.weeklyPreview : true,
      projectReminder: settings.projectReminder !== undefined ? settings.projectReminder : true,
      casReminder: settings.casReminder !== undefined ? settings.casReminder : true,
      highPriorityReminder: settings.highPriorityReminder !== undefined ? settings.highPriorityReminder : true,
      overdueReminder: settings.overdueReminder !== undefined ? settings.overdueReminder : true,
      soundReminder: settings.soundReminder !== undefined ? settings.soundReminder : true,
      vibrateReminder: settings.vibrateReminder !== undefined ? settings.vibrateReminder : true
    });

    wx.setNavigationBarColor({
      frontColor: settings.darkMode ? '#ffffff' : '#000000',
      backgroundColor: settings.darkMode ? '#1e1e1e' : '#ffffff'
    });
  },

  saveSettings(updates) {
    const settings = Storage.getSettings() || {};
    const newSettings = { ...settings, ...updates };
    Storage.setSettings(newSettings);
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

    this.saveSettings({ remindTime });

    wx.showToast({
      title: '提醒时间已更新',
      icon: 'success'
    });
  },

  onReminderTimeChange(e) {
    const reminderTime = e.detail.value;
    this.setData({ reminderTime });
    this.saveSettings({ reminderTime });
    wx.showToast({
      title: '已设置提醒时间',
      icon: 'success'
    });
  },

  onDailySummaryChange(e) {
    const dailySummary = e.detail.value;
    this.setData({ dailySummary });
    this.saveSettings({ dailySummary });
    if (dailySummary) {
      this.requestSubscribeMessage();
    }
  },

  onWeeklyPreviewChange(e) {
    const weeklyPreview = e.detail.value;
    this.setData({ weeklyPreview });
    this.saveSettings({ weeklyPreview });
  },

  onProjectReminderChange(e) {
    const projectReminder = e.detail.value;
    this.setData({ projectReminder });
    this.saveSettings({ projectReminder });
  },

  onCasReminderChange(e) {
    const casReminder = e.detail.value;
    this.setData({ casReminder });
    this.saveSettings({ casReminder });
  },

  onHighPriorityReminderChange(e) {
    const highPriorityReminder = e.detail.value;
    this.setData({ highPriorityReminder });
    this.saveSettings({ highPriorityReminder });
  },

  onOverdueReminderChange(e) {
    const overdueReminder = e.detail.value;
    this.setData({ overdueReminder });
    this.saveSettings({ overdueReminder });
  },

  onSoundReminderChange(e) {
    const soundReminder = e.detail.value;
    this.setData({ soundReminder });
    this.saveSettings({ soundReminder });
  },

  onVibrateReminderChange(e) {
    const vibrateReminder = e.detail.value;
    this.setData({ vibrateReminder });
    this.saveSettings({ vibrateReminder });
  },

  onTestReminder() {
    // 播放提示音
    if (this.data.soundReminder) {
      wx.showToast({
        title: '🔔 测试提醒',
        icon: 'none',
        duration: 2000
      });
    }

    // 震动反馈
    if (this.data.vibrateReminder) {
      wx.vibrateShort({
        type: 'light'
      });
    }

    wx.showToast({
      title: '提醒测试已发送',
      icon: 'success'
    });
  },

  requestSubscribeMessage() {
    wx.requestSubscribeMessage({
      tmplIds: ['your_template_id'], // 需要替换为实际的模板ID
      success(res) {
        console.log('订阅消息授权结果:', res);
      },
      fail(err) {
        console.log('订阅消息授权失败:', err);
      }
    });
  }
});
