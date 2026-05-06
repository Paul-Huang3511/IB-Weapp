// pages/task-edit/task-edit.js
const Storage = require('../../utils/storage');
const DateUtils = require('../../utils/date');

Page({
  data: {
    taskId: null,
    title: '',
    description: '',
    dueDate: '',
    dueTime: '00:00',
    subject: '',
    subjectIndex: 0,
    type: 'homework',
    typeIndex: 0,
    priority: 'medium',
    priorityIndex: 1,
    remind: 1,
    remindIndex: 0,
    subtasks: [],
    subjectCategories: [
      {
        name: '数学',
        subjects: ['Math AA HL', 'Math AA SL', 'Math AI HL', 'Math AI SL']
      },
      {
        name: '科学',
        subjects: ['Physics HL', 'Physics SL', 'Chemistry HL', 'Chemistry SL', 'Biology HL', 'Biology SL',
                   'Computer Science HL', 'Computer Science SL', 'Design Technology HL', 'Design Technology SL']
      },
      {
        name: '个人与社会',
        subjects: ['Economics HL', 'Economics SL', 'Business HL', 'Business SL',
                   'History HL', 'History SL', 'Geography HL', 'Geography SL',
                   'Psychology HL', 'Psychology SL', 'Philosophy HL', 'Philosophy SL',
                   'Global Politics HL', 'Global Politics SL', 'Social and Cultural Anthropology HL', 'Social and Cultural Anthropology SL',
                   'World Religions SL']
      },
      {
        name: '语言与文学',
        subjects: ['English A HL', 'English A SL', 'Chinese A HL', 'Chinese A SL',
                   'Language A: Literature HL', 'Language A: Literature SL',
                   'Language A: Language and Literature HL', 'Language A: Language and Literature SL']
      },
      {
        name: '语言习得',
        subjects: ['English B HL', 'English B SL', 'Chinese B HL', 'Chinese B SL',
                   'French B HL', 'French B SL', 'Spanish B HL', 'Spanish B SL', 'German B HL', 'German B SL',
                   'Japanese B HL', 'Japanese B SL', 'Korean B HL', 'Korean B SL']
      },
      {
        name: '艺术',
        subjects: ['Visual Arts HL', 'Visual Arts SL', 'Music HL', 'Music SL',
                   'Theatre HL', 'Theatre SL', 'Film HL', 'Film SL', 'Dance HL', 'Dance SL']
      },
      {
        name: '核心课程',
        subjects: ['TOK', 'CAS', 'EE']
      }
    ],
    selectedCategoryIndex: 0,
    showSubjectPicker: false,
    types: [
      { value: 'homework', label: '作业' },
      { value: 'ia', label: 'IA' },
      { value: 'ee', label: 'EE' },
      { value: 'cas', label: 'CAS' },
      { value: 'exam', label: '考试复习' },
      { value: 'competition', label: '竞赛' },
      { value: 'other', label: '其他' }
    ],
    priorities: [
      { value: 'high', label: '高' },
      { value: 'medium', label: '中' },
      { value: 'low', label: '低' }
    ],
    remindOptions: [
      { value: 1, label: '提前1天' },
      { value: 3, label: '提前3天' },
      { value: 7, label: '提前1周' }
    ],
    darkMode: false
  },

  onLoad(options) {
    Storage.applyDarkMode(this, true);
    this.setData({
      dueDate: options.date || DateUtils.formatDate(new Date())
    });

    if (options.id) {
      this.loadTask(options.id);
    }
  },

  loadTask(taskId) {
    const tasks = Storage.getTasks();
    const task = tasks.find(t => t.id === taskId);
    
    if (task) {
      const subjectIndex = this.data.subjects.indexOf(task.subject || '');
      const typeIndex = this.data.types.findIndex(t => t.value === task.type);
      const priorityIndex = this.data.priorities.findIndex(p => p.value === task.priority);
      const remindIndex = this.data.remindOptions.findIndex(r => r.value === (task.remind || 1));
      
      this.setData({
        taskId,
        title: task.title,
        description: task.description || '',
        dueDate: task.dueDate,
        dueTime: task.dueTime || '00:00',
        subject: task.subject || '',
        subjectIndex,
        type: task.type,
        typeIndex,
        priority: task.priority,
        priorityIndex,
        remind: task.remind || 1,
        remindIndex,
        subtasks: task.subtasks || []
      });
    }
  },

  onTitleInput(e) {
    this.setData({ title: e.detail.value });
  },

  onDescriptionInput(e) {
    this.setData({ description: e.detail.value });
  },

  onDateChange(e) {
    this.setData({ dueDate: e.detail.value });
  },

  onTimeChange(e) {
    this.setData({ dueTime: e.detail.value });
  },

  onSubjectChange(e) {
    // 打开科目选择弹窗
    this.setData({
      showSubjectPicker: true
    });
  },

  onCategoryChange(e) {
    const index = parseInt(e.currentTarget.dataset.index);
    this.setData({
      selectedCategoryIndex: index,
      subject: ''
    });
  },

  onSubjectTap(e) {
    const subject = e.currentTarget.dataset.subject;
    this.setData({
      subject,
      showSubjectPicker: false
    });
  },

  onCloseSubjectPicker() {
    this.setData({
      showSubjectPicker: false
    });
  },

  onTypeChange(e) {
    const index = e.detail.value;
    this.setData({
      type: this.data.types[index].value,
      typeIndex: index
    });
  },

  onPriorityChange(e) {
    const index = e.detail.value;
    this.setData({
      priority: this.data.priorities[index].value,
      priorityIndex: index
    });
  },

  onRemindChange(e) {
    const index = e.detail.value;
    this.setData({
      remind: this.data.remindOptions[index].value,
      remindIndex: index
    });
  },

  onAddSubtask() {
    wx.showModal({
      title: '添加子任务',
      editable: true,
      placeholderText: '输入子任务名称',
      success: (res) => {
        if (res.confirm && res.content) {
          const subtasks = this.data.subtasks;
          subtasks.push({
            id: Storage.generateId(),
            title: res.content,
            completed: false
          });
          this.setData({ subtasks });
        }
      }
    });
  },

  onSubtaskTap(e) {
    const index = e.currentTarget.dataset.index;
    const subtasks = this.data.subtasks;
    subtasks[index].completed = !subtasks[index].completed;
    this.setData({ subtasks });
  },

  onDeleteSubtask(e) {
    const index = e.currentTarget.dataset.index;
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这个子任务吗？',
      success: (res) => {
        if (res.confirm) {
          const subtasks = this.data.subtasks.filter((_, i) => i !== index);
          this.setData({ subtasks });
        }
      }
    });
  },

  onSave() {
    if (!this.data.title.trim()) {
      wx.showToast({
        title: '请输入任务标题',
        icon: 'none'
      });
      return;
    }

    const task = {
      id: this.data.taskId || Storage.generateId(),
      title: this.data.title,
      description: this.data.description,
      dueDate: this.data.dueDate,
      dueTime: this.data.dueTime,
      subject: this.data.subject,
      type: this.data.type,
      priority: this.data.priority,
      remind: this.data.remind,
      subtasks: this.data.subtasks,
      completed: false,
      createdAt: new Date().toISOString()
    };

    const tasks = Storage.getTasks();

    if (this.data.taskId) {
      const index = tasks.findIndex(t => t.id === this.data.taskId);
      if (index !== -1) {
        tasks[index] = task;
      }
    } else {
      tasks.push(task);
    }

    Storage.setTasks(tasks);

    // 调试：验证保存是否成功
    const savedTasks = Storage.getTasks();
    console.log('保存后的任务列表:', savedTasks);
    console.log('当前页面日期:', this.data.dueDate);

    wx.showToast({
      title: '保存成功',
      icon: 'success'
    });

    setTimeout(() => {
      wx.navigateBack();
    }, 500);
  },

  onDelete() {
    if (!this.data.taskId) {
      wx.navigateBack();
      return;
    }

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
  }
});
