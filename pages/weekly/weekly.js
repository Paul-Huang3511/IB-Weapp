// pages/weekly/weekly.js
const Storage = require('../../utils/storage');
const DateUtils = require('../../utils/date');

Page({
  data: {
    weekDays: [],
    currentDate: DateUtils.formatDate(new Date()),
    selectedDate: DateUtils.formatDate(new Date()),
    tasks: [],
    selectedDateTasks: [],
    weekStats: {},
    weekTasks: [], // 本周所有任务（扁平化列表）
    hasNoTasks: true, // 本周是否没有任何任务
    darkMode: false,
    highPriorityCount: 0,
    withSubtasksCount: 0,
    weekTotalTasks: 0,
    weekHighPriorityTasks: 0,
    busiestDayName: '',
    userInfo: null
  },

  onLoad() {
    this.checkLogin();
    Storage.applyDarkMode(this, true);
    this.initWeekDays();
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
    this.setData({ userInfo });
  },

  loadUserInfo() {
    const userInfo = Storage.getUserInfo();
    if (userInfo) {
      this.setData({ userInfo });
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

  initWeekDays() {
    const weekDays = DateUtils.getWeekDays(this.data.currentDate);
    const weekDaysWithInfo = weekDays.map(date => {
      const d = new Date(date);
      return {
        date,
        dayName: ['日', '一', '二', '三', '四', '五', '六'][d.getDay()],
        dayNum: d.getDate(),
        isToday: DateUtils.isSameDay(date, this.data.currentDate),
        isSelected: DateUtils.isSameDay(date, this.data.selectedDate)
      };
    });

    this.setData({
      weekDays: weekDaysWithInfo
    });
  },

  loadTasks() {
    const allTasks = Storage.getTasks();

    // 调试日志
    console.log('=== 周视图 loadTasks 调试信息 ===');
    console.log('本周日期范围:', this.data.weekDays.map(d => d.date));
    console.log('所有任务:', allTasks);

    // 计算每一天的任务统计
    const stats = {};
    this.data.weekDays.forEach(day => {
      const dayTasks = allTasks.filter(task =>
        !task.completed && task.dueDate === day.date
      );
      stats[day.date] = {
        total: dayTasks.length,
        high: dayTasks.filter(t => t.priority === 'high').length
      };
      console.log(`${day.date}: ${dayTasks.length} 个任务`);
    });

    // 获取选中日期的任务
    const selectedTasks = allTasks.filter(task => {
      return task.dueDate === this.data.selectedDate && !task.completed;
    });

    // 计算子任务完成情况
    selectedTasks.forEach(task => {
      if (task.subtasks && task.subtasks.length > 0) {
        task.completedSubtasks = task.subtasks.filter(st => st.completed).length;
      }
    });

    // 获取本周的所有任务并按日期排序
    const weekTasks = [];
    this.data.weekDays.forEach(day => {
      const dayTasks = allTasks.filter(task =>
        !task.completed && task.dueDate === day.date
      );

      // 计算每个任务的子任务完成情况
      dayTasks.forEach(task => {
        if (task.subtasks && task.subtasks.length > 0) {
          task.completedSubtasks = task.subtasks.filter(st => st.completed).length;
        }
        weekTasks.push(task);
      });
    });

    console.log('本周任务总数:', weekTasks.length);
    console.log('========================');

    // 预计算本周是否没有任何任务
    const hasNoTasks = weekTasks.length === 0;

    // 预计算选中日期任务的统计信息
    const highPriorityCount = selectedTasks.filter(t => t.priority === 'high').length;
    const withSubtasksCount = selectedTasks.filter(t => t.subtasks && t.subtasks.length > 0).length;

    // 预计算本周概览统计
    const weekTotalTasks = this.data.weekDays.reduce((sum, day) => sum + (stats[day.date]?.total || 0), 0);
    const weekHighPriorityTasks = this.data.weekDays.reduce((sum, day) => sum + (stats[day.date]?.high || 0), 0);
    const busiestDay = this.data.weekDays.reduce((max, day) => (stats[day.date]?.total || 0) > (stats[max.date]?.total || 0) ? day : max);

    this.setData({
      tasks: allTasks,
      selectedDateTasks: selectedTasks,
      weekStats: stats,
      weekTasks,
      hasNoTasks,
      highPriorityCount,
      withSubtasksCount,
      weekTotalTasks,
      weekHighPriorityTasks,
      busiestDayName: busiestDay.dayName
    });
  },

  onDaySelect(e) {
    const date = e.currentTarget.dataset.date;
    const weekDays = this.data.weekDays.map(day => ({
      ...day,
      isSelected: day.date === date
    }));

    this.setData({
      selectedDate: date,
      weekDays
    });

    // 加载选中日期的任务
    const selectedTasks = this.data.tasks.filter(task => {
      return task.dueDate === date && !task.completed;
    });

    selectedTasks.forEach(task => {
      if (task.subtasks && task.subtasks.length > 0) {
        task.completedSubtasks = task.subtasks.filter(st => st.completed).length;
      }
    });

    // 预计算选中日期任务的统计信息
    const highPriorityCount = selectedTasks.filter(t => t.priority === 'high').length;
    const withSubtasksCount = selectedTasks.filter(t => t.subtasks && t.subtasks.length > 0).length;

    this.setData({
      selectedDateTasks: selectedTasks,
      highPriorityCount,
      withSubtasksCount
    });
  },

  onAddTask() {
    wx.navigateTo({
      url: '/pages/task-edit/task-edit?date=' + this.data.selectedDate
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

  onPrevWeek() {
    const newDate = DateUtils.addDays(this.data.weekDays[0].date, -7);
    const weekDays = DateUtils.getWeekDays(newDate).map(date => {
      const d = new Date(date);
      return {
        date,
        dayName: ['日', '一', '二', '三', '四', '五', '六'][d.getDay()],
        dayNum: d.getDate(),
        isToday: DateUtils.isSameDay(date, this.data.currentDate),
        isSelected: DateUtils.isSameDay(date, this.data.selectedDate)
      };
    });

    this.setData({ weekDays });
    this.loadTasks();
  },

  onNextWeek() {
    const newDate = DateUtils.addDays(this.data.weekDays[6].date, 7);
    const weekDays = DateUtils.getWeekDays(newDate).map(date => {
      const d = new Date(date);
      return {
        date,
        dayName: ['日', '一', '二', '三', '四', '五', '六'][d.getDay()],
        dayNum: d.getDate(),
        isToday: DateUtils.isSameDay(date, this.data.currentDate),
        isSelected: DateUtils.isSameDay(date, this.data.selectedDate)
      };
    });

    this.setData({ weekDays });
    this.loadTasks();
  }
});
