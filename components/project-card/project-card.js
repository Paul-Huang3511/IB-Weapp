// components/project-card/project-card.js
Component({
  properties: {
    project: {
      type: Object,
      value: {}
    }
  },

  data: {
    typeLabels: {
      ia: 'IA',
      ee: 'EE',
      cas: 'CAS'
    },
    casTypeLabels: {
      creativity: '创造力',
      activity: '活动',
      service: '服务'
    },
    progress: 0
  },

  observers: {
    'project': function(project) {
      if (!project) return;
      this.calculateProgress();
    }
  },

  methods: {
    onProjectTap() {
      this.triggerEvent('tap', {
        project: this.properties.project
      });
    },

    onDeleteTap(e) {
      this.triggerEvent('delete', {
        projectId: this.properties.project.id
      });
    },

    calculateProgress() {
      const { project } = this.properties;
      if (!project.milestones || project.milestones.length === 0) {
        this.setData({ progress: 0 });
        return;
      }
      const completed = project.milestones.filter(m => m.completed).length;
      const progress = Math.round((completed / project.milestones.length) * 100);
      this.setData({ progress });
    }
  }
});
