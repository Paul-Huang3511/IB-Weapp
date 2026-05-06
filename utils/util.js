// utils/util.js

const formatTime = date => {
  const year = date.getFullYear()
  const month = date.getMonth() + 1
  const day = date.getDate()
  const hour = date.getHours()
  const minute = date.getMinutes()
  const second = date.getSeconds()

  return `${[year, month, day].map(formatNumber).join('/')} ${[hour, minute, second].map(formatNumber).join(':')}`
}

const formatDate = date => {
  const year = date.getFullYear()
  const month = date.getMonth() + 1
  const day = date.getDate()
  return `${[year, month, day].map(formatNumber).join('/')}`
}

const formatNumber = n => {
  n = n.toString()
  return n[1] ? n : `0${n}`
}

const getWeekStart = (date) => {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  return new Date(d.setDate(diff));
}

const getWeekEnd = (date) => {
  const weekStart = getWeekStart(date);
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 6);
  return weekEnd;
}

const getDaysInWeek = (date) => {
  const weekStart = getWeekStart(date);
  const days = [];
  for (let i = 0; i < 7; i++) {
    const day = new Date(weekStart);
    day.setDate(day.getDate() + i);
    days.push(day);
  }
  return days;
}

const isToday = (date) => {
  const today = new Date();
  const target = new Date(date);
  return today.getFullYear() === target.getFullYear() &&
    today.getMonth() === target.getMonth() &&
    today.getDate() === target.getDate();
}

const isTomorrow = (date) => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const target = new Date(date);
  return tomorrow.getFullYear() === target.getFullYear() &&
    tomorrow.getMonth() === target.getMonth() &&
    tomorrow.getDate() === target.getDate();
}

const getDaysUntil = (date) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(date);
  target.setHours(0, 0, 0, 0);
  const diffTime = target - today;
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

const comparePriority = (a, b) => {
  const priorityMap = { '高': 3, '中': 2, '低': 1 };
  return priorityMap[b.priority] - priorityMap[a.priority];
}

const getCompletionRate = (tasks) => {
  if (tasks.length === 0) return 0;
  const completed = tasks.filter(t => t.completed).length;
  return Math.round((completed / tasks.length) * 100);
}

const exportToText = (data) => {
  let text = '';
  if (Array.isArray(data)) {
    data.forEach((item, index) => {
      text += `${index + 1}. ${item.title || item.name}\n`;
      if (item.description) text += `   描述: ${item.description}\n`;
      if (item.dueDate) text += `   截止: ${item.dueDate}\n`;
      text += '\n';
    });
  }
  return text;
}

module.exports = {
  formatTime,
  formatDate,
  getWeekStart,
  getWeekEnd,
  getDaysInWeek,
  isToday,
  isTomorrow,
  getDaysUntil,
  comparePriority,
  getCompletionRate,
  exportToText
}
