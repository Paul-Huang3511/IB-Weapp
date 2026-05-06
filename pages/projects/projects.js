// pages/projects/projects.js
const Storage = require('../../utils/storage');
const DateUtils = require('../../utils/date');

Page({
  data: {
    projects: [],
    filteredProjects: [],
    activeTab: 'all', // all, ia, ee, cas
    darkMode: false,
    userInfo: null
  },

  onLoad() {
    this.checkLogin();
    Storage.applyDarkMode(this, true);
    this.loadProjects();
  },

  onShow() {
    this.loadUserInfo();
    this.loadProjects();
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

  loadProjects() {
    const projects = Storage.getProjects();
    const tasks = Storage.getTasks();

    // 为每个项目计算关联的任务数量
    const projectsWithCount = projects.map(project => {
      const taskCount = tasks.filter(t => t.projectId === project.id).length;
      return {
        ...project,
        taskCount
      };
    });

    // 根据激活的标签筛选项目
    const { activeTab } = this.data;
    let filteredProjects = [];
    if (activeTab === 'all') {
      filteredProjects = projectsWithCount;
    } else {
      filteredProjects = projectsWithCount.filter(p => p.type === activeTab);
    }

    this.setData({
      projects: projectsWithCount,
      filteredProjects
    });
  },

  onTabChange(e) {
    const tab = e.currentTarget.dataset.tab;
    this.setData({ activeTab: tab }, () => {
      this.loadProjects();
    });
  },

  onAddProject() {
    wx.navigateTo({
      url: '/pages/project-edit/project-edit'
    });
  },

  onProjectTap(e) {
    const project = e.detail.project;
    wx.navigateTo({
      url: `/pages/project-detail/project-detail?id=${project.id}`
    });
  },

  onProjectDelete(e) {
    const projectId = e.detail.projectId;
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这个项目吗？',
      success: (res) => {
        if (res.confirm) {
          const projects = Storage.getProjects().filter(p => p.id !== projectId);
          Storage.setProjects(projects);
          this.loadProjects();
          wx.showToast({
            title: '已删除',
            icon: 'success'
          });
        }
      }
    });
  }
});
