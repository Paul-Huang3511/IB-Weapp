// pages/register/register.js
const Storage = require('../../utils/storage');

Page({
  data: {
    username: '',
    password: '',
    confirmPassword: '',
    nickname: '',
    ibSystem: 'IB Diploma Programme (DP)',
    ibSystemIndex: 0,
    ibSystems: [
      'IB Diploma Programme (DP)',
      'IB Career-related Programme (CP)',
      'IB Primary Years Programme (PYP)',
      'IB Middle Years Programme (MYP)'
    ]
  },

  onLoad() {
    Storage.applyDarkMode(this);
  },

  onUsernameInput(e) {
    this.setData({ username: e.detail.value });
  },

  onPasswordInput(e) {
    this.setData({ password: e.detail.value });
  },

  onConfirmPasswordInput(e) {
    this.setData({ confirmPassword: e.detail.value });
  },

  onNicknameInput(e) {
    this.setData({ nickname: e.detail.value });
  },

  onIBSystemChange(e) {
    const index = e.detail.value;
    this.setData({
      ibSystemIndex: index,
      ibSystem: this.data.ibSystems[index]
    });
  },

  onRegister() {
    // 验证用户名
    if (!this.data.username.trim()) {
      wx.showToast({
        title: '请输入用户名',
        icon: 'none'
      });
      return;
    }

    // 验证密码
    if (this.data.password.length < 6) {
      wx.showToast({
        title: '密码至少6位',
        icon: 'none'
      });
      return;
    }

    // 验证确认密码
    if (this.data.password !== this.data.confirmPassword) {
      wx.showToast({
        title: '两次密码不一致',
        icon: 'none'
      });
      return;
    }

    // 显示加载提示
    wx.showLoading({
      title: '注册中...'
    });

    // 模拟注册请求
    setTimeout(() => {
      // 检查用户名是否已存在
      const users = Storage.getUsers();
      const existingUser = users.find(u => u.username === this.data.username);

      if (existingUser) {
        wx.hideLoading();
        wx.showToast({
          title: '用户名已存在',
          icon: 'none'
        });
        return;
      }

      // 创建新用户
      const newUser = {
        id: Date.now().toString(),
        username: this.data.username,
        password: this.data.password,
        nickname: this.data.nickname || this.data.username,
        ibSystem: this.data.ibSystem,
        createdAt: new Date().toISOString()
      };

      // 保存用户
      users.push(newUser);
      Storage.setUsers(users);

      // 自动登录
      const userInfo = {
        ...newUser,
        isLoggedIn: true,
        loginTime: new Date().toISOString()
      };
      Storage.setUserInfo(userInfo);

      wx.hideLoading();
      wx.showToast({
        title: '注册成功',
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

  onGoLogin() {
    wx.navigateBack();
  }
});
