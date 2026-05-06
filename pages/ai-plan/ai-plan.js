// pages/ai-plan/ai-plan.js
const Storage = require('../../utils/storage');
const DateUtils = require('../../utils/date');
const AIService = require('../../utils/ai-service');

Page({
  data: {
    currentDate: DateUtils.formatDate(new Date()),
    currentDateString: DateUtils.formatDateCN(new Date()),
    currentMonth: new Date().getMonth(),
    currentYear: new Date().getFullYear(),
    calendarDays: [],
    selectedDate: null,
    selectedDateString: null,
    dailyPlan: null,
    allTasks: [],
    allProjects: [],
    totalTasks: 0,
    pendingTasks: 0,
    completedTasks: 0,
    totalProjects: 0,
    activeProjects: 0,
    completedProjects: 0,
    generatedPlans: {}, // 存储每一天的规划 {date: plan}
    isGenerating: false,
    darkMode: false,
    userInfo: null,
    showDayDetail: false
  },

  onLoad() {
    this.checkLogin();
    Storage.applyDarkMode(this, true);
    this.loadUserInfo();
    this.loadAllTasks();
    this.loadGeneratedPlans();
    this.generateCalendar();
  },

  onShow() {
    this.loadUserInfo();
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

  loadAllTasks() {
    const tasks = Storage.getTasks() || [];
    const projects = Storage.getProjects() || [];

    // 计算所有任务的状态
    const pendingTasks = tasks.filter(t => !t.completed).length;
    const completedTasks = tasks.filter(t => t.completed).length;

    // 计算所有项目的状态
    const totalProjects = projects.length;
    const activeProjects = projects.filter(p => !p.completed).length;
    const completedProjects = projects.filter(p => p.completed).length;

    // 待完成 = 未完成的学习任务 + 未完成的长期项目
    const totalPending = pendingTasks + activeProjects;

    // 已完成 = 已完成的学习任务 + 已完成的长期项目
    const totalCompleted = completedTasks + completedProjects;

    this.setData({
      allTasks: tasks,
      allProjects: projects,
      totalTasks: tasks.length,
      pendingTasks: totalPending,
      completedTasks: totalCompleted,
      totalProjects,
      activeProjects,
      completedProjects
    });
  },

  // 加载已生成的AI计划
  loadGeneratedPlans() {
    const storedPlans = wx.getStorageSync('ai_generated_plans') || {};
    console.log('加载已保存的AI计划:', storedPlans);
    this.setData({ generatedPlans: storedPlans });
  },

  // 保存AI计划到本地
  saveGeneratedPlans(plans) {
    console.log('保存AI计划:', plans);
    wx.setStorageSync('ai_generated_plans', plans);
  },

  generateCalendar() {
    const year = this.data.currentYear;
    const month = this.data.currentMonth;

    // 获取当月第一天是星期几
    const firstDay = new Date(year, month, 1).getDay();
    // 获取当月有多少天
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    // 生成日历数组
    const calendarDays = [];

    // 填充前面的空白
    for (let i = 0; i < firstDay; i++) {
      calendarDays.push({
        day: null,
        date: null,
        isToday: false,
        hasPlan: false,
        taskCount: 0,
        isSelected: false
      });
    }

    // 填充日期
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const dateObj = new Date(year, month, day);
      const today = new Date();
      const isToday = dateObj.toDateString() === today.toDateString();
      const plan = this.data.generatedPlans[dateStr];

      // 计算这一天有多少任务
      const taskCount = this.data.allTasks.filter(t => t.dueDate === dateStr && !t.completed).length;

      calendarDays.push({
        day,
        date: dateStr,
        dateString: `${month + 1}月${day}日`,
        isToday,
        hasPlan: !!plan,
        taskCount,
        isSelected: this.data.selectedDate === dateStr
      });
    }

    this.setData({ calendarDays });
  },

  onPrevMonth() {
    let { currentYear, currentMonth } = this.data;
    currentMonth--;
    if (currentMonth < 0) {
      currentMonth = 11;
      currentYear--;
    }
    this.setData({ currentYear, currentMonth }, () => {
      this.generateCalendar();
    });
  },

  onNextMonth() {
    let { currentYear, currentMonth } = this.data;
    currentMonth++;
    if (currentMonth > 11) {
      currentMonth = 0;
      currentYear++;
    }
    this.setData({ currentYear, currentMonth }, () => {
      this.generateCalendar();
    });
  },

  onDateTap(e) {
    const date = e.currentTarget.dataset.date;
    const dateString = e.currentTarget.dataset.dateString;

    console.log('点击日期:', date, dateString);
    console.log('该日期的计划:', this.data.generatedPlans[date]);

    const plan = this.data.generatedPlans[date] || null;

    this.setData({
      selectedDate: date,
      selectedDateString: dateString,
      dailyPlan: plan,
      showDayDetail: true
    }, () => {
      this.generateCalendar();
    });
  },

  onGenerateAllPlans() {
    console.log('点击生成本月计划按钮');
    console.log('总任务数:', this.data.totalTasks);
    console.log('所有任务:', this.data.allTasks);

    if (this.data.totalTasks === 0) {
      wx.showToast({
        title: '暂无任务，请先添加任务',
        icon: 'none'
      });
      return;
    }

    wx.showModal({
      title: '生成AI学习计划',
      content: `当前有${this.data.totalTasks}个学习任务，${this.data.totalProjects}个长期项目，将为您生成本月学习计划`,
      confirmText: '开始生成',
      success: (res) => {
        if (res.confirm) {
          this.generateMonthlyPlan();
        }
      }
    });
  },

  async generateMonthlyPlan() {
    this.setData({ isGenerating: true });

    console.log('========== 开始生成AI计划 ==========');
    console.log('任务总数:', this.data.allTasks.length);
    console.log('项目总数:', this.data.allProjects.length);

    try {
      // 尝试使用真实AI生成
      const aiResult = await AIService.generateStudyPlan(
        this.data.allTasks,
        this.data.allProjects,
        this.data.currentMonth,
        this.data.currentYear
      );

      if (aiResult) {
        // AI生成成功
        console.log('AI生成的计划:', aiResult);
        this.handleAISuccess(aiResult);
        return;
      }

      // AI调用失败或返回null，使用备用算法
      console.log('使用备用算法生成计划');
      this.generateWithFallbackAlgorithm();

    } catch (error) {
      console.error('生成计划失败:', error);

      // 出错时使用备用算法
      this.generateWithFallbackAlgorithm();
    }
  },

  // AI生成成功的处理
  handleAISuccess(aiResult) {
    const generatedPlans = {};

    if (aiResult.plans) {
      for (const dateStr in aiResult.plans) {
        const dayPlan = aiResult.plans[dateStr];
        generatedPlans[dateStr] = this.convertAIPlanToDayPlan(dateStr, dayPlan);
      }
    }

    console.log('转换后的计划:', generatedPlans);

    this.setData({
      generatedPlans,
      isGenerating: false
    });

    this.saveGeneratedPlans(generatedPlans);
    this.generateCalendar();

    wx.showToast({
      title: `AI已生成${Object.keys(generatedPlans).length}天计划`,
      icon: 'success'
    });
  },

  // 转换AI返回的数据为日计划格式
  convertAIPlanToDayPlan(dateStr, aiPlan) {
    const tasks = aiPlan.tasks || [];
    const highTasks = tasks.filter(t => t.priority === 'high');
    const mediumTasks = tasks.filter(t => t.priority === 'medium');
    const lowTasks = tasks.filter(t => t.priority === 'low');

    const dateObj = new Date(dateStr);
    const dayOfWeek = dateObj.getDay();
    const studyRules = this.getStudyRules(dayOfWeek);

    return {
      date: dateStr,
      dayOfWeek: dayOfWeek,
      studyRule: studyRules.description,
      totalTasks: tasks.length,
      highTasksCount: highTasks.length,
      mediumTasksCount: mediumTasks.length,
      lowTasksCount: lowTasks.length,
      timeSlots: aiPlan.timeSlots || this.generateTimeSlots(dayOfWeek, highTasks, mediumTasks, lowTasks),
      suggestions: [
        { type: 'success', text: 'AI已根据您的任务和规则优化了学习安排' }
      ]
    };
  },

  // 备用算法生成计划
  generateWithFallbackAlgorithm() {
    const generatedPlans = {};

    // 获取本月所有日期
    const year = this.data.currentYear;
    const month = this.data.currentMonth;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    console.log(`使用备用算法: ${year}年${month + 1}月, 共${daysInMonth}天`);

    // 收集所有未完成的任务
    const allPendingTasks = this.data.allTasks.filter(task => !task.completed);
    allPendingTasks.sort((a, b) => {
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    });

    console.log(`未完成任务数: ${allPendingTasks.length}`);

    // 为每一天生成计划
    let planCount = 0;
    let allocatedTasks = new Set();

    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const currentDate = new Date(year, month, day);

      if (currentDate < today) continue;

      const dayTasks = this.selectTasksForDay(allPendingTasks, allocatedTasks, currentDate, day);

      if (dayTasks.length > 0) {
        generatedPlans[dateStr] = this.generateDayPlan(dateStr, dayTasks, this.data.allProjects);
        planCount++;
        dayTasks.forEach(task => allocatedTasks.add(task.id));
      }
    }

    console.log('生成的计划数量:', planCount);

    this.setData({
      generatedPlans,
      isGenerating: false
    });

    this.saveGeneratedPlans(generatedPlans);
    this.generateCalendar();

    wx.showToast({
      title: `已生成${planCount}天计划`,
      icon: 'success'
    });
  },

  // 为某一天选择合适的任务
  selectTasksForDay(allTasks, allocatedTasks, currentDate, dayOfMonth) {
    const dayOfWeek = currentDate.getDay(); // 0=周日, 1=周一, ..., 6=周六
    const dayTasks = [];

    // 根据星期几确定最大学习时长和任务数
    const studyRules = this.getStudyRules(dayOfWeek);
    const maxTasksPerDay = studyRules.maxTasks;
    const maxStudyHours = studyRules.maxHours;

    console.log(`${dayOfMonth}日（周${['日','一','二','三','四','五','六'][dayOfWeek]}）: 最多${maxTasksPerDay}个任务，最长${maxStudyHours}小时`);

    // 按优先级和截止日期选择任务
    const sortedTasks = [...allTasks].sort((a, b) => {
      // 优先级高的在前
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      const priorityDiff = priorityOrder[b.priority] - priorityOrder[a.priority];
      if (priorityDiff !== 0) return priorityDiff;

      // 截止日期近的在前
      const aDueDate = new Date(a.dueDate || '9999-12-31');
      const bDueDate = new Date(b.dueDate || '9999-12-31');
      const dateDiff = aDueDate - bDueDate;
      if (dateDiff !== 0) return dateDiff;

      return 0;
    });

    // 计算当前任务总时长
    let totalHours = 0;

    for (const task of sortedTasks) {
      // 跳过已分配的任务
      if (allocatedTasks.has(task.id)) {
        continue;
      }

      // 跳过已完成的任务
      if (task.completed) {
        continue;
      }

      // 跳过已过期的任务
      if (task.dueDate) {
        const dueDate = new Date(task.dueDate);
        dueDate.setHours(23, 59, 59, 999);
        if (currentDate > dueDate) {
          continue;
        }
      }

      // 估算任务所需时间
      const taskHours = this.estimateTaskHours(task.type);

      // 检查是否超过当天最大学习时长
      if (totalHours + taskHours > maxStudyHours) {
        console.log(`  超过最大时长，跳过任务: ${task.title} (${taskHours}小时)`);
        continue;
      }

      // 每天最多分配N个任务
      if (dayTasks.length >= maxTasksPerDay) {
        console.log(`  达到最大任务数，停止分配`);
        break;
      }

      dayTasks.push(task);
      totalHours += taskHours;
      console.log(`  ✓ 添加任务: ${task.title} (${taskHours}小时)`);
    }

    console.log(`  当天总时长: ${totalHours}小时`);

    return dayTasks;
  },

  // 根据星期几获取学习规则
  getStudyRules(dayOfWeek) {
    // 周一到周四：晚上2小时
    // 周五：晚上1小时
    // 周末：上午1小时+下午2小时+晚上2小时 = 5小时

    if (dayOfWeek >= 1 && dayOfWeek <= 4) {
      // 周一到周四
      return {
        maxHours: 2,
        maxTasks: 2,
        description: '周一到周四：晚上2小时'
      };
    } else if (dayOfWeek === 5) {
      // 周五
      return {
        maxHours: 1,
        maxTasks: 1,
        description: '周五：晚上1小时'
      };
    } else {
      // 周末（周六、周日）
      return {
        maxHours: 5,
        maxTasks: 4,
        description: '周末：上午1小时+下午2小时+晚上2小时'
      };
    }
  },

  // 估算任务所需时间（小时）
  estimateTaskHours(type) {
    const hoursMap = {
      'homework': 1,
      'ia': 1.5,
      'ee': 2,
      'cas': 1,
      'exam': 1.5,
      'competition': 2,
      'other': 0.75
    };
    return hoursMap[type] || 1;
  },

  generateDayPlan(dateStr, tasks, projects) {
    const dateObj = new Date(dateStr);
    const dayOfWeek = dateObj.getDay();

    // 获取学习规则
    const studyRules = this.getStudyRules(dayOfWeek);

    // 按优先级分组
    const highTasks = tasks.filter(t => t.priority === 'high');
    const mediumTasks = tasks.filter(t => t.priority === 'medium');
    const lowTasks = tasks.filter(t => t.priority === 'low');

    // 获取关联的项目信息
    const taskWithProject = tasks.map(task => {
      const project = projects.find(p => p.id === task.projectId);
      return {
        ...task,
        projectName: project ? project.name : '',
        projectType: project ? project.type : ''
      };
    });

    // 根据星期几生成时间段安排
    const timeSlots = this.generateTimeSlots(dayOfWeek, highTasks, mediumTasks, lowTasks);

    // 生成建议
    const suggestions = this.generateSuggestions(dayOfWeek, tasks, highTasks, mediumTasks, lowTasks);

    return {
      date: dateStr,
      dayOfWeek: dayOfWeek,
      studyRule: studyRules.description,
      totalTasks: tasks.length,
      highTasksCount: highTasks.length,
      mediumTasksCount: mediumTasks.length,
      lowTasksCount: lowTasks.length,
      timeSlots,
      suggestions
    };
  },

  // 根据星期几生成时间段安排
  generateTimeSlots(dayOfWeek, highTasks, mediumTasks, lowTasks) {
    const timeSlots = [];

    if (dayOfWeek >= 1 && dayOfWeek <= 4) {
      // 周一到周四：只有晚上学习
      timeSlots.push({
        period: '晚上 (19:00-21:00)',
        tasks: [...highTasks, ...mediumTasks, ...lowTasks].map(t => ({
          ...t,
          suggestedTime: '19:00',
          estimatedDuration: this.estimateDuration(t.type),
          priority: t.priority === 'high' ? '高' : t.priority === 'medium' ? '中' : '低'
        })),
        focus: '集中完成当日学习任务'
      });
    } else if (dayOfWeek === 5) {
      // 周五：晚上学习1小时
      timeSlots.push({
        period: '晚上 (19:00-20:00)',
        tasks: [...highTasks, ...mediumTasks, ...lowTasks].map(t => ({
          ...t,
          suggestedTime: '19:00',
          estimatedDuration: this.estimateDuration(t.type),
          priority: t.priority === 'high' ? '高' : t.priority === 'medium' ? '中' : '低'
        })),
        focus: '轻松完成学习任务'
      });
    } else {
      // 周末：上午、下午、晚上
      timeSlots.push({
        period: '上午 (09:00-10:00)',
        tasks: highTasks.slice(0, 1).map(t => ({
          ...t,
          suggestedTime: '09:00',
          estimatedDuration: this.estimateDuration(t.type),
          priority: '高'
        })),
        focus: '集中精力完成高优先级任务'
      });

      timeSlots.push({
        period: '下午 (14:00-16:00)',
        tasks: mediumTasks.map(t => ({
          ...t,
          suggestedTime: '14:00',
          estimatedDuration: this.estimateDuration(t.type),
          priority: '中'
        })),
        focus: '处理中等优先级任务'
      });

      timeSlots.push({
        period: '晚上 (19:00-21:00)',
        tasks: [...highTasks.slice(1), ...lowTasks].map(t => ({
          ...t,
          suggestedTime: '19:00',
          estimatedDuration: this.estimateDuration(t.type),
          priority: t.priority === 'high' ? '高' : t.priority === 'medium' ? '中' : '低'
        })),
        focus: '完成剩余任务或复习'
      });
    }

    return timeSlots;
  },

  // 生成建议
  generateSuggestions(dayOfWeek, tasks, highTasks, mediumTasks, lowTasks) {
    const suggestions = [];

    if (highTasks.length > 2) {
      suggestions.push({ type: 'warning', text: `今天有${highTasks.length}个高优先级任务，需要特别注意` });
    }

    if (dayOfWeek >= 6) {
      suggestions.push({ type: 'info', text: '周末学习时间充足，可以安排更多任务' });
    } else if (dayOfWeek === 5) {
      suggestions.push({ type: 'info', text: '周五学习时间较短，建议只安排重要任务' });
    }

    if (tasks.length > 0 && suggestions.length === 0) {
      suggestions.push({ type: 'success', text: '今日任务安排合理' });
    }

    return suggestions;
  },

  estimateDuration(type) {
    const durations = {
      'homework': '60分钟',
      'ia': '90分钟',
      'ee': '120分钟',
      'cas': '60分钟',
      'exam': '90分钟',
      'competition': '120分钟',
      'other': '45分钟'
    };
    return durations[type] || '60分钟';
  },

  onTaskTap(e) {
    const taskId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/task-detail/task-detail?id=${taskId}`
    });
  },

  onBackToCalendar() {
    this.setData({ showDayDetail: false });
  },

  // 添加当日任务
  onAddDayTask() {
    // 显示任务选择列表
    const allTasks = this.data.allTasks.filter(t => !t.completed);
    const allProjects = this.data.allProjects.filter(p => !p.completed);

    if (allTasks.length === 0 && allProjects.length === 0) {
      wx.showToast({
        title: '暂无可添加的任务',
        icon: 'none'
      });
      return;
    }

    // 构建选择列表
    const items = [
      ...allTasks.map(t => ({
        id: t.id,
        type: 'task',
        title: t.title,
        priority: t.priority,
        taskType: t.type
      })),
      ...allProjects.map(p => ({
        id: p.id,
        type: 'project',
        title: p.name,
        priority: 'medium',
        taskType: p.type
      }))
    ];

    // 显示选择弹窗
    wx.showActionSheet({
      itemList: items.map(item => `${item.title} (${item.taskType})`),
      success: (res) => {
        const selectedItem = items[res.tapIndex];
        this.addTaskToDayPlan(selectedItem);
      }
    });
  },

  // 添加任务到当日计划
  addTaskToDayPlan(item) {
    const date = this.data.selectedDate;
    const currentPlan = this.data.generatedPlans[date];

    if (!currentPlan) {
      // 创建新计划
      const newPlan = this.createEmptyDayPlan(date);
      newPlan.tasks.push(this.convertItemToTask(item));
      newPlan.timeSlots[0].tasks.push(this.convertItemToSlotTask(item));

      this.savePlan(date, newPlan);
      this.refreshDayDetail();
      wx.showToast({
        title: '添加成功',
        icon: 'success'
      });
      return;
    }

    // 检查任务是否已存在
    const exists = currentPlan.tasks.some(t => t.id === item.id);
    if (exists) {
      wx.showToast({
        title: '该任务已在计划中',
        icon: 'none'
      });
      return;
    }

    // 添加到计划
    currentPlan.tasks.push(this.convertItemToTask(item));

    // 添加到时间段
    const slot = currentPlan.timeSlots[0];
    if (slot) {
      slot.tasks.push(this.convertItemToSlotTask(item));
    }

    // 更新统计
    this.updatePlanStatistics(currentPlan);
    this.savePlan(date, currentPlan);
    this.refreshDayDetail();
    wx.showToast({
      title: '添加成功',
      icon: 'success'
    });
  },

  // 转换为任务格式
  convertItemToTask(item) {
    return {
      id: item.id,
      title: item.title,
      priority: item.priority,
      type: item.taskType,
      estimatedHours: this.estimateHoursByType(item.taskType)
    };
  },

  // 转换为时间段任务格式
  convertItemToSlotTask(item) {
    return {
      id: item.id,
      title: item.title,
      priority: item.priority,
      suggestedTime: '待安排',
      estimatedDuration: this.estimateDuration(item.taskType)
    };
  },

  // 根据类型估算小时数
  estimateHoursByType(type) {
    const map = {
      'homework': 1,
      'ia': 1.5,
      'ee': 2,
      'cas': 1,
      'exam': 1.5,
      'competition': 2,
      'other': 0.75
    };
    return map[type] || 1;
  },

  // 创建空的日计划
  createEmptyDayPlan(date) {
    const dateObj = new Date(date);
    const dayOfWeek = dateObj.getDay();

    return {
      date: date,
      dayOfWeek: dayOfWeek,
      tasks: [],
      timeSlots: [{
        period: '待安排',
        tasks: [],
        focus: '自定义计划'
      }]
    };
  },

  // 编辑当日计划
  onEditDayPlan() {
    const plan = this.data.dailyPlan;
    if (!plan || plan.tasks.length === 0) {
      wx.showModal({
        title: '管理计划',
        content: '该日期暂无任务，是否删除此计划？',
        success: (res) => {
          if (res.confirm) {
            this.deleteDayPlan();
          }
        }
      });
      return;
    }

    // 显示任务操作选择
    const taskItems = plan.tasks.map(t => `${t.title} (${t.type})`);

    wx.showActionSheet({
      itemList: ['删除整个计划', '删除任务', ...taskItems],
      success: (res) => {
        if (res.tapIndex === 0) {
          // 删除整个计划
          wx.showModal({
            title: '删除计划',
            content: '确定要删除该日期的所有计划吗？',
            success: (res) => {
              if (res.confirm) {
                this.deleteDayPlan();
              }
            }
          });
        } else if (res.tapIndex === 1) {
          // 显示删除任务选择
          wx.showActionSheet({
            itemList: taskItems,
            success: (res) => {
              this.removeTaskFromDayPlan(plan.tasks[res.tapIndex].id);
            }
          });
        }
      }
    });
  },

  // 删除整个日计划
  deleteDayPlan() {
    const date = this.data.selectedDate;
    const plans = { ...this.data.generatedPlans };
    delete plans[date];

    this.setData({ generatedPlans: plans });
    this.saveGeneratedPlans(plans);

    wx.showToast({
      title: '删除成功',
      icon: 'success'
    });

    // 返回日历视图
    setTimeout(() => {
      this.setData({
        showDayDetail: false,
        dailyPlan: null
      }, () => {
        this.generateCalendar();
      });
    }, 500);
  },

  // 从当日计划删除任务
  removeTaskFromDayPlan(taskId) {
    const date = this.data.selectedDate;
    const plan = this.data.generatedPlans[date];

    if (!plan) return;

    // 从任务列表删除
    plan.tasks = plan.tasks.filter(t => t.id !== taskId);

    // 从时间段删除
    plan.timeSlots.forEach(slot => {
      slot.tasks = slot.tasks.filter(t => t.id !== taskId);
    });

    // 更新统计
    this.updatePlanStatistics(plan);
    this.savePlan(date, plan);
    this.refreshDayDetail();
    wx.showToast({
      title: '删除成功',
      icon: 'success'
    });
  },

  // 更新计划统计
  updatePlanStatistics(plan) {
    plan.totalTasks = plan.tasks.length;
    plan.highTasksCount = plan.tasks.filter(t => t.priority === 'high').length;
    plan.mediumTasksCount = plan.tasks.filter(t => t.priority === 'medium').length;
    plan.lowTasksCount = plan.tasks.filter(t => t.priority === 'low').length;
  },

  // 刷新日详情
  refreshDayDetail() {
    const date = this.data.selectedDate;
    const plan = this.data.generatedPlans[date];

    this.setData({
      dailyPlan: plan
    }, () => {
      this.generateCalendar();
    });
  },

  // 保存计划
  savePlan(date, plan) {
    const plans = { ...this.data.generatedPlans };
    plans[date] = plan;
    this.saveGeneratedPlans(plans);
  },

  onGoBack() {
    wx.navigateBack();
  }
});
