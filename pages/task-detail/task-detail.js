// pages/task-detail/task-detail.js
const Storage = require('../../utils/storage');
const DateUtils = require('../../utils/date');

Page({
  data: {
    taskId: null,
    task: null,
    darkMode: false,
    priorityLabels: {
      high: '高',
      medium: '中',
      low: '低'
    },
    typeLabels: {
      homework: '作业',
      ia: 'IA',
      ee: 'EE',
      cas: 'CAS',
      exam: '考试复习',
      other: '其他'
    }
  },

  onLoad(options) {
    Storage.applyDarkMode(this, true);
    this.setData({
      taskId: options.id
    });

    this.loadTask();
  },

  onShow() {
    this.loadTask();
  },

  loadTask() {
    const tasks = Storage.getTasks();
    const task = tasks.find(t => t.id === this.data.taskId);
    
    if (task) {
      // 计算子任务完成情况
      if (task.subtasks && task.subtasks.length > 0) {
        task.completedSubtasks = task.subtasks.filter(st => st.completed).length;
      }
      
      this.setData({ task });
    } else {
      wx.showToast({
        title: '任务不存在',
        icon: 'none'
      });
      setTimeout(() => {
        wx.navigateBack();
      }, 1500);
    }
  },

  onEdit() {
    wx.navigateTo({
      url: `/pages/task-edit/task-edit?id=${this.data.taskId}`
    });
  },

  onToggleComplete() {
    const tasks = Storage.getTasks();
    const index = tasks.findIndex(t => t.id === this.data.taskId);
    
    if (index !== -1) {
      tasks[index].completed = !tasks[index].completed;
      Storage.setTasks(tasks);
      this.loadTask();
      
      if (tasks[index].completed) {
        wx.showToast({
          title: '任务已完成',
          icon: 'success'
        });
      }
    }
  },

  onDelete() {
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这个任务吗？',
      success: (res) => {
        if (res.confirm) {
          const tasks = Storage.getTasks().filter(t => t.id !== this.data.taskId);
          Storage.setTasks(tasks);
          wx.showToast({
            title: '已删除',
            icon: 'success'
          });
          setTimeout(() => {
            wx.navigateBack();
          }, 1500);
        }
      }
    });
  },

  onSubtaskTap(e) {
    const index = e.currentTarget.dataset.index;
    const tasks = Storage.getTasks();
    const taskIndex = tasks.findIndex(t => t.id === this.data.taskId);
    
    if (taskIndex !== -1) {
      tasks[taskIndex].subtasks[index].completed = !tasks[taskIndex].subtasks[index].completed;
      Storage.setTasks(tasks);
      this.loadTask();
    }
  }
});
