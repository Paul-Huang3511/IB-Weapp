// utils/date.js - 日期处理工具
const DateUtils = {
  // 格式化日期为 YYYY-MM-DD
  formatDate(date) {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  },

  // 格式化日期为 YYYY年MM月DD日
  formatDateCN(date) {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = d.getMonth() + 1;
    const day = d.getDate();
    const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    const weekDay = weekDays[d.getDay()];
    return `${year}年${month}月${day}日 ${weekDay}`;
  },

  // 格式化时间 HH:mm
  formatTime(date) {
    const d = new Date(date);
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
  },

  // 获取本周开始日期（周一）
  getWeekStart(date) {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    d.setDate(diff);
    return this.formatDate(d);
  },

  // 获取本周结束日期（周日）
  getWeekEnd(date) {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? 0 : 7);
    d.setDate(diff);
    return this.formatDate(d);
  },

  // 获取一周日期数组
  getWeekDays(date) {
    const weekStart = new Date(this.getWeekStart(date));
    const days = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(weekStart);
      d.setDate(d.getDate() + i);
      days.push(this.formatDate(d));
    }
    return days;
  },

  // 判断两个日期是否是同一天
  isSameDay(date1, date2) {
    return this.formatDate(date1) === this.formatDate(date2);
  },

  // 获取日期差异（天数）
  getDaysDiff(date1, date2) {
    const d1 = new Date(date1);
    const d2 = new Date(date2);
    const diffTime = d2 - d1;
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  },

  // 添加天数
  addDays(date, days) {
    const d = new Date(date);
    d.setDate(d.getDate() + days);
    return this.formatDate(d);
  }
};

module.exports = DateUtils;
