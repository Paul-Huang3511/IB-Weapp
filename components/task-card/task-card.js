// components/task-card/task-card.js
const DateUtils = require('../../utils/date');

Component({
  properties: {
    task: {
      type: Object,
      value: {}
    },
    showDate: {
      type: Boolean,
      value: false
    }
  },

  observers: {
    'task': function(task) {
      if (task && task.dueDate) {
        this.setDateStatus(task.dueDate);
      }
    }
  },

  data: {
    priorityColors: {
      high: '#e74c3c',
      medium: '#f39c12',
      low: '#3498db'
    },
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
      exam: '考试',
      other: '其他'
    },
    dateStatus: '' // overdue, today, normal
  },

  methods: {
    setDateStatus(dueDate) {
      const today = DateUtils.formatDate(new Date());
      let status = 'normal';

      if (dueDate < today) {
        status = 'overdue';
      } else if (dueDate === today) {
        status = 'today';
      }

      this.setData({ dateStatus: status });
    },

    onTaskTap() {
      this.triggerEvent('tap', {
        task: this.properties.task
      });
    },

    onCheckTap(e) {
      this.triggerEvent('check', {
        taskId: this.properties.task.id
      });
    },

    onDeleteTap(e) {
      this.triggerEvent('delete', {
        taskId: this.properties.task.id
      });
    }
  }
});
