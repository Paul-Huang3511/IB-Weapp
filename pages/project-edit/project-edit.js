// pages/project-edit/project-edit.js
const Storage = require('../../utils/storage');
const DateUtils = require('../../utils/date');

Page({
  data: {
    projectId: null,
    title: '',
    description: '',
    type: 'ia',
    typeIndex: 0,
    subject: '',
    subjectIndex: 0,
    totalHours: 0,
    milestones: [],
    casType: 'creativity',
    casTypeIndex: 0,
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
    types: [
      { value: 'ia', label: 'IA (Internal Assessment)' },
      { value: 'ee', label: 'EE (Extended Essay)' },
      { value: 'cas', label: 'CAS (Creativity, Activity, Service)' }
    ],
    casTypes: [
      { value: 'creativity', label: '创造力 (Creativity)' },
      { value: 'activity', label: '活动 (Activity)' },
      { value: 'service', label: '服务 (Service)' }
    ],
    darkMode: false,
    tempMilestoneTitle: '',
    showDatePicker: false,
    showSubjectPicker: false,
    selectedDate: DateUtils.formatDate(new Date())
  },

  onLoad(options) {
    Storage.applyDarkMode(this, true);

    if (options.id) {
      this.loadProject(options.id);
    }
  },

  loadProject(projectId) {
    const projects = Storage.getProjects();
    const project = projects.find(p => p.id === projectId);
    
    if (project) {
      const typeIndex = this.data.types.findIndex(t => t.value === project.type);
      const subjectIndex = this.data.subjects.indexOf(project.subject || '');
      const casTypeIndex = this.data.casTypes.findIndex(c => c.value === (project.casType || 'creativity'));
      
      this.setData({
        projectId,
        title: project.title,
        description: project.description || '',
        type: project.type,
        typeIndex,
        subject: project.subject || '',
        subjectIndex,
        totalHours: project.totalHours || 0,
        milestones: project.milestones || [],
        casType: project.casType || 'creativity',
        casTypeIndex
      });
    }
  },

  onTitleInput(e) {
    this.setData({ title: e.detail.value });
  },

  onDescriptionInput(e) {
    this.setData({ description: e.detail.value });
  },

  onTypeChange(e) {
    const index = e.detail.value;
    this.setData({
      type: this.data.types[index].value,
      typeIndex: index
    });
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

  onCasTypeChange(e) {
    const index = e.detail.value;
    this.setData({
      casType: this.data.casTypes[index].value,
      casTypeIndex: index
    });
  },

  onHoursInput(e) {
    this.setData({ totalHours: parseInt(e.detail.value) || 0 });
  },

  onAddMilestone() {
    wx.showModal({
      title: '添加里程碑',
      editable: true,
      placeholderText: '输入里程碑名称',
      success: (res) => {
        if (res.confirm && res.content) {
          // 临时保存里程碑名称
          this.setData({
            tempMilestoneTitle: res.content,
            showDatePicker: true
          });
        }
      }
    });
  },

  onDateChange(e) {
    const selectedDate = e.detail.value;
    this.addMilestoneWithDate(selectedDate);
    this.setData({
      showDatePicker: false
    });
  },

  onDateCancel() {
    this.setData({
      showDatePicker: false,
      tempMilestoneTitle: ''
    });
  },

  addMilestoneWithDate(date) {
    const milestones = this.data.milestones;
    milestones.push({
      id: Storage.generateId(),
      title: this.data.tempMilestoneTitle,
      dueDate: date,
      completed: false
    });
    this.setData({
      milestones,
      tempMilestoneTitle: ''
    });
  },

  onMilestoneTap(e) {
    const index = e.currentTarget.dataset.index;
    const milestones = this.data.milestones;
    milestones[index].completed = !milestones[index].completed;
    this.setData({ milestones });
  },

  onDeleteMilestone(e) {
    const index = e.currentTarget.dataset.index;
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这个里程碑吗？',
      success: (res) => {
        if (res.confirm) {
          const milestones = this.data.milestones.filter((_, i) => i !== index);
          this.setData({ milestones });
        }
      }
    });
  },

  onSave() {
    if (!this.data.title.trim()) {
      wx.showToast({
        title: '请输入项目标题',
        icon: 'none'
      });
      return;
    }

    const project = {
      id: this.data.projectId || Storage.generateId(),
      title: this.data.title,
      description: this.data.description,
      type: this.data.type,
      subject: this.data.subject,
      totalHours: this.data.totalHours,
      casType: this.data.casType,
      milestones: this.data.milestones,
      createdAt: new Date().toISOString()
    };

    const projects = Storage.getProjects();
    
    if (this.data.projectId) {
      const index = projects.findIndex(p => p.id === this.data.projectId);
      if (index !== -1) {
        projects[index] = project;
      }
    } else {
      projects.push(project);
    }

    Storage.setProjects(projects);
    
    wx.showToast({
      title: '保存成功',
      icon: 'success'
    });

    setTimeout(() => {
      wx.navigateBack();
    }, 1500);
  },

  onDelete() {
    if (!this.data.projectId) {
      wx.navigateBack();
      return;
    }

    wx.showModal({
      title: '确认删除',
      content: '确定要删除这个项目吗？',
      success: (res) => {
        if (res.confirm) {
          const projects = Storage.getProjects().filter(p => p.id !== this.data.projectId);
          Storage.setProjects(projects);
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
