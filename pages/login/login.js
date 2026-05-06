// pages/login/login.js
const Storage = require('../../utils/storage');

Page({
  data: {
    username: '',
    password: '',
    rememberMe: false,
    darkMode: false
  },

  onLoad() {
    Storage.applyDarkMode(this);
    this.checkLoginStatus();
  },

  checkLoginStatus() {
    // 检查是否已登录
    const userInfo = Storage.getUserInfo();
    if (userInfo && userInfo.isLoggedIn) {
      // 已登录，跳转到首页
      wx.switchTab({
        url: '/pages/daily/daily'
      });
      return;
    }

    // 检查是否有保存的登录信息
    const savedLogin = Storage.getLoginInfo();
    if (savedLogin && savedLogin.rememberMe) {
      this.setData({
        username: savedLogin.username,
        password: savedLogin.password,
        rememberMe: savedLogin.rememberMe
      });
    }
  },

  onUsernameInput(e) {
    this.setData({ username: e.detail.value });
  },

  onPasswordInput(e) {
    this.setData({ password: e.detail.value });
  },

  onToggleRemember() {
    this.setData({ rememberMe: !this.data.rememberMe });
  },

  onLogin() {
    if (!this.data.username.trim()) {
      wx.showToast({
        title: '请输入用户名',
        icon: 'none'
      });
      return;
    }

    if (!this.data.password.trim()) {
      wx.showToast({
        title: '请输入密码',
        icon: 'none'
      });
      return;
    }

    // 显示加载提示
    wx.showLoading({
      title: '登录中...'
    });

    // 模拟登录请求
    setTimeout(() => {
      // 检查用户是否存在
      const users = Storage.getUsers();
      const user = users.find(u => u.username === this.data.username);

      if (!user) {
        wx.hideLoading();
        wx.showModal({
          title: '登录失败',
          content: '用户不存在，是否立即注册？',
          success: (res) => {
            if (res.confirm) {
              this.onRegister();
            }
          }
        });
        return;
      }

      // 验证密码
      if (user.password !== this.data.password) {
        wx.hideLoading();
        wx.showToast({
          title: '密码错误',
          icon: 'none'
        });
        return;
      }

      // 登录成功
      const userInfo = {
        ...user,
        isLoggedIn: true,
        loginTime: new Date().toISOString()
      };

      Storage.setUserInfo(userInfo);

      // 保存登录信息
      if (this.data.rememberMe) {
        Storage.setLoginInfo({
          username: this.data.username,
          password: this.data.password,
          rememberMe: true
        });
      } else {
        Storage.setLoginInfo({
          username: '',
          password: '',
          rememberMe: false
        });
      }

      wx.hideLoading();
      wx.showToast({
        title: '登录成功',
        icon: 'success'
      });

      // 跳转到首页
      setTimeout(() => {
        wx.switchTab({
          url: '/pages/daily/daily'
        });
      }, 1000);
    }, 500);
  },

  onRegister() {
    wx.navigateTo({
      url: '/pages/register/register'
    });
  }
});
