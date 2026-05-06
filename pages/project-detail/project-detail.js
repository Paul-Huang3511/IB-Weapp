// pages/project-detail/project-detail.js
const Storage = require('../../utils/storage');

Page({
  data: {
    projectId: null,
    project: null,
    darkMode: false,
    typeLabels: {
      ia: 'IA (Internal Assessment)',
      ee: 'EE (Extended Essay)',
      cas: 'CAS (Creativity, Activity, Service)'
    },
    casTypeLabels: {
      creativity: '创造力 (Creativity)',
      activity: '活动 (Activity)',
      service: '服务 (Service)'
    }
  },

  onLoad(options) {
    Storage.applyDarkMode(this, true);
    this.setData({
      projectId: options.id
    });

    this.loadProject();
  },

  onShow() {
    this.loadProject();
  },

  loadProject() {
    const projects = Storage.getProjects();
    const project = projects.find(p => p.id === this.data.projectId);
    
    if (project) {
      this.setData({ project });
    } else {
      wx.showToast({
        title: '项目不存在',
        icon: 'none'
      });
      setTimeout(() => {
        wx.navigateBack();
      }, 1500);
    }
  },

  onEdit() {
    wx.navigateTo({
      url: `/pages/project-edit/project-edit?id=${this.data.projectId}`
    });
  },

  onDelete() {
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
  },

  onMilestoneTap(e) {
    const index = e.currentTarget.dataset.index;
    const projects = Storage.getProjects();
    const projectIndex = projects.findIndex(p => p.id === this.data.projectId);
    
    if (projectIndex !== -1) {
      projects[projectIndex].milestones[index].completed = !projects[projectIndex].milestones[index].completed;
      Storage.setProjects(projects);
      this.loadProject();
    }
  },

  getProgress() {
    const { project } = this.data;
    if (!project || !project.milestones || project.milestones.length === 0) return 0;
    const completed = project.milestones.filter(m => m.completed).length;
    return Math.round((completed / project.milestones.length) * 100);
  }
});
