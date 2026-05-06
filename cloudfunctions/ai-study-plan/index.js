// cloudfunctions/ai-study-plan/index.js
const cloud = require('wx-server-sdk');
cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
});

// 使用微信云开发AI服务生成学习计划
exports.main = async (event, context) => {
  const startTime = Date.now();
  console.log('收到AI计划请求:', event);
  console.log('当前时间戳:', startTime);

  const { prompt, tasks, projects, month, year } = event;

  try {
    // 调用微信云开发AI服务
    const aiResult = await callWeChatAI(prompt);

    if (!aiResult) {
      console.log('AI调用失败，返回null，前端将使用备用算法');
      return null;
    }

    // 解析AI返回的JSON
    const plans = parseAIResponse(aiResult);

    if (!plans) {
      console.log('AI解析失败，返回null，前端将使用备用算法');
      return null;
    }

    console.log('AI生成的计划:', plans);

    return {
      plans: plans,
      isAI: true
    };

  } catch (error) {
    const elapsed = Date.now() - startTime;
    console.error('云函数执行错误:', error);
    console.error('错误信息:', error.message);
    console.error('错误堆栈:', error.stack);
    console.error('总耗时:', elapsed, 'ms');

    // 返回null，让前端使用备用算法
    return null;
  }
};

// 调用通义千问AI服务
async function callWeChatAI(prompt) {
  try {
    console.log('开始调用通义千问AI...');
    console.time('通义千问调用时间');

    // 通义千问API配置
    const API_KEY = 'sk-f713de3a7c844a71aa60d35a6d9b2351';
    const API_URL = 'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions';

    console.log('提示词长度:', prompt.length);

    // 使用Node.js原生https模块
    const https = require('https');

    // 构建请求数据 - 减少max_tokens提高速度
    const requestData = JSON.stringify({
      model: 'qwen-turbo',
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.3,
      max_tokens: 800  // 减少到800 token提高速度
    });

    // 解析URL
    const url = new URL(API_URL);
    const options = {
      hostname: url.hostname,
      port: 443,
      path: url.pathname,
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(requestData)
      },
      timeout: 8000  // 设置8秒超时
    };

    // 发送请求
    const aiContent = await new Promise((resolve, reject) => {
      const req = https.request(options, (res) => {
        let data = '';

        res.on('data', (chunk) => {
          data += chunk;
        });

        res.on('end', () => {
          try {
            const response = JSON.parse(data);
            if (res.statusCode === 200 && response.choices && response.choices[0]) {
              resolve(response.choices[0].message.content);
            } else {
              console.error('通义千问返回错误:', response);
              reject(new Error('API返回错误'));
            }
          } catch (error) {
            console.error('JSON解析失败:', error);
            reject(error);
          }
        });
      });

      req.on('error', (error) => {
        console.error('请求错误:', error);
        reject(error);
      });

      req.on('timeout', () => {
        req.destroy();
        reject(new Error('请求超时'));
      });

      req.write(requestData);
      req.end();
    });

    console.log('通义千问响应成功');
    console.timeEnd('通义千问调用时间');
    console.log('AI返回内容长度:', aiContent.length);
    console.log('AI返回内容:', aiContent);

    return aiContent;

  } catch (error) {
    console.error('通义千问调用错误:', error.message);

    // 如果API调用失败，返回null，使用备用算法
    return null;
  }
}

// 生成AI响应（通义千问返回的内容）
async function generateAIResponse(prompt) {
  // 通义千问在callWeChatAI函数中调用
  // 这里保留作为备用
  return null;
}

// 从提示词中提取任务信息
function extractTasksFromPrompt(prompt) {
  const tasks = [];
  const taskPattern = /- (.*?)（优先级：(.*?)，类型：(.*?)，截止日期：(.*?)）\n/g;

  let match;
  while ((match = taskPattern.exec(prompt)) !== null) {
    tasks.push({
      title: match[1],
      priority: match[2],
      type: match[3],
      dueDate: match[4]
    });
  }

  return tasks;
}

// 生成模拟计划
function generateMockPlans(tasks) {
  const plans = {};
  const today = new Date();

  // 为接下来几天生成计划
  for (let i = 0; i < 7; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    const dateStr = date.toISOString().split('T')[0];
    const dayOfWeek = date.getDay();

    // 根据星期几决定任务数量
    let maxTasks = dayOfWeek >= 6 ? 3 : (dayOfWeek === 5 ? 1 : 2);

    // 选择任务
    const dayTasks = tasks.slice(0, Math.min(maxTasks, tasks.length));

    if (dayTasks.length > 0) {
      plans[dateStr] = {
        date: dateStr,
        tasks: dayTasks.map(task => ({
          id: generateId(),
          title: task.title,
          priority: task.priority,
          estimatedHours: getEstimatedHours(task.type),
          type: task.type
        })),
        timeSlots: generateTimeSlots(dayOfWeek, dayTasks)
      };

      // 移除已分配的任务
      tasks.splice(0, dayTasks.length);
    }
  }

  return plans;
}

// 生成时间段
function generateTimeSlots(dayOfWeek, tasks) {
  const slots = [];

  if (dayOfWeek >= 1 && dayOfWeek <= 4) {
    // 周一到周四：晚上
    slots.push({
      period: '晚上 (19:00-21:00)',
      tasks: tasks.map(t => ({
        ...t,
        suggestedTime: '19:00',
        estimatedDuration: getDurationMinutes(t.type) + '分钟'
      })),
      focus: '完成当日学习任务'
    });
  } else if (dayOfWeek === 5) {
    // 周五：晚上1小时
    slots.push({
      period: '晚上 (19:00-20:00)',
      tasks: tasks.slice(0, 1).map(t => ({
        ...t,
        suggestedTime: '19:00',
        estimatedDuration: getDurationMinutes(t.type) + '分钟'
      })),
      focus: '轻松完成学习任务'
    });
  } else {
    // 周末：三个时间段
    const highTasks = tasks.filter(t => t.priority === 'high');
    const otherTasks = tasks.filter(t => t.priority !== 'high');

    slots.push({
      period: '上午 (09:00-10:00)',
      tasks: highTasks.slice(0, 1).map(t => ({
        ...t,
        suggestedTime: '09:00',
        estimatedDuration: getDurationMinutes(t.type) + '分钟'
      })),
      focus: '完成高优先级任务'
    });

    slots.push({
      period: '下午 (14:00-16:00)',
      tasks: otherTasks.slice(0, 2).map(t => ({
        ...t,
        suggestedTime: '14:00',
        estimatedDuration: getDurationMinutes(t.type) + '分钟'
      })),
      focus: '处理中等优先级任务'
    });

    slots.push({
      period: '晚上 (19:00-21:00)',
      tasks: [...highTasks.slice(1), ...otherTasks.slice(2)].map(t => ({
        ...t,
        suggestedTime: '19:00',
        estimatedDuration: getDurationMinutes(t.type) + '分钟'
      })),
      focus: '完成剩余任务'
    });
  }

  return slots;
}

// 获取预估时长（小时）
function getEstimatedHours(type) {
  const map = {
    'homework': 1,
    'ia': 1.5,
    'ee': 2,
    'cas': 1,
    'exam': 1.5,
    'competition': 2,
    'other': 0.75
  };
  return map[type] || 1;
}

// 获取时长（分钟）
function getDurationMinutes(type) {
  const map = {
    'homework': 60,
    'ia': 90,
    'ee': 120,
    'cas': 60,
    'exam': 90,
    'competition': 120,
    'other': 45
  };
  return map[type] || 60;
}

// 生成ID
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// 解析AI响应
function parseAIResponse(response) {
  try {
    const data = JSON.parse(response);

    // 如果返回的是完整格式，直接返回
    if (data.plans) {
      return data.plans;
    }

    // 否则包装为标准格式
    return {
      [data.date || new Date().toISOString().split('T')[0]]: data
    };

  } catch (error) {
    console.error('JSON解析失败:', error);
    return null;
  }
}
