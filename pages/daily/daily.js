// pages/daily/daily.js
const Storage = require('../../utils/storage');
const DateUtils = require('../../utils/date');

Page({
  data: {
    currentDate: DateUtils.formatDate(new Date()),
    currentDateString: DateUtils.formatDateCN(new Date()),
    tasks: [],
    todayTasks: [],
    completedTasks: [],
    filterType: 'all', // all, high, today, completed
    filteredTasks: [],
    darkMode: false,
    userInfo: null,
    avatarText: ''
  },

  onLoad() {
    this.checkLogin();
    Storage.applyDarkMode(this, true);
    this.loadSettings();
    this.loadTasks();
  },

  onShow() {
    this.loadUserInfo();
    this.loadTasks();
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
  },

  loadTasks() {
    const allTasks = Storage.getTasks();
    const today = this.data.currentDate;

    // 调试日志
    console.log('=== loadTasks 调试信息 ===');
    console.log('所有任务:', allTasks);
    console.log('今天日期:', today);
    console.log('筛选前的任务数量:', allTasks.length);

    // 筛选今日任务 - 使用字符串去除空格后再比较
    const todayTasks = allTasks.filter(task => {
      const taskDate = (task.dueDate || '').trim();
      const todayDate = today.trim();
      console.log(`检查任务: ${task.title}, 截止日期: [${taskDate}], 今天: [${todayDate}], 匹配: ${taskDate === todayDate}`);
      return !task.completed && taskDate === todayDate;
    });

    console.log('今日任务数量:', todayTasks.length);

    // 筛选已完成任务
    const completedTasks = allTasks.filter(task => task.completed);

    // 计算子任务完成情况
    todayTasks.forEach(task => {
      if (task.subtasks && task.subtasks.length > 0) {
        task.completedSubtasks = task.subtasks.filter(st => st.completed).length;
      }
    });

    // 计算所有未完成的任务（全部待办）
    const allPendingTasks = allTasks.filter(task => !task.completed).sort((a, b) => a.dueDate.localeCompare(b.dueDate));

    // 计算所有高优先级的未完成任务
    const highPriorityTasks = allPendingTasks.filter(t => t.priority === 'high');

    // 根据筛选类型计算显示的任务
    const { filterType } = this.data;
    let filteredTasks = [];
    switch (filterType) {
      case 'high':
        filteredTasks = highPriorityTasks;
        break;
      case 'pending':
        // 显示所有未完成的任务，按截止日期排序
        filteredTasks = allPendingTasks;
        break;
      case 'completed':
        filteredTasks = completedTasks;
        break;
      case 'all':
      default:
        // 全部：包含所有待办任务（今日+未来）和所有已完成任务
        filteredTasks = [...allPendingTasks, ...completedTasks];
        break;
    }

    console.log('筛选后的任务:', filteredTasks);
    console.log('========================');

    this.setData({
      tasks: allTasks,
      todayTasks,
      completedTasks,
      filteredTasks
    });
  },

  onAddTask() {
    wx.navigateTo({
      url: '/pages/task-edit/task-edit?date=' + this.data.currentDate
    });
  },

  onTaskTap(e) {
    const task = e.detail.task;
    wx.navigateTo({
      url: `/pages/task-detail/task-detail?id=${task.id}`
    });
  },

  onTaskCheck(e) {
    const taskId = e.detail.taskId;
    const tasks = this.data.tasks;
    const taskIndex = tasks.findIndex(t => t.id === taskId);
    
    if (taskIndex !== -1) {
      tasks[taskIndex].completed = !tasks[taskIndex].completed;
      Storage.setTasks(tasks);
      this.loadTasks();
      
      if (tasks[taskIndex].completed) {
        wx.showToast({
          title: '任务已完成',
          icon: 'success'
        });
      }
    }
  },

  onTaskDelete(e) {
    const taskId = e.detail.taskId;
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这个任务吗？',
      success: (res) => {
        if (res.confirm) {
          const tasks = this.data.tasks.filter(t => t.id !== taskId);
          Storage.setTasks(tasks);
          this.loadTasks();
          wx.showToast({
            title: '已删除',
            icon: 'success'
          });
        }
      }
    });
  },

  onFilterChange(e) {
    const filterType = e.currentTarget.dataset.type;
    this.setData({ filterType }, () => {
      this.loadTasks();
    });
  },

  onGoWeekly() {
    wx.switchTab({
      url: '/pages/weekly/weekly'
    });
  },

  onGoProjects() {
    wx.switchTab({
      url: '/pages/projects/projects'
    });
  },

  onGoCAS() {
    wx.navigateTo({
      url: '/pages/cas/cas'
    });
  },

  onGoReminder() {
    wx.navigateTo({
      url: '/pages/reminder/reminder'
    });
  },

  onGoAIPlan() {
    wx.navigateTo({
      url: '/pages/ai-plan/ai-plan'
    });
  }
});
