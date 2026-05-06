// utils/ai-service.js - AI服务工具
const AIService = {
  // 调用AI生成学习计划（直接调用API，不通过云函数）
  async generateStudyPlan(tasks, projects, month, year) {
    try {
      // 构建提示词
      const prompt = this.buildPrompt(tasks, projects, month, year);

      console.log('调用AI生成计划...');

      // 直接调用通义千问API
      const result = await this.callTongyiAI(prompt);

      if (!result) {
        console.log('AI返回无效或为空，使用备用算法');
        return null;
      }

      // 解析AI返回的JSON
      const plans = this.parseAIResponse(result);

      if (plans) {
        console.log('AI成功返回计划');
        return {
          plans: plans,
          isAI: true
        };
      }

      console.log('AI解析失败，使用备用算法');
      return null;

    } catch (error) {
      console.error('AI调用失败:', error);
      return null;
    }
  },

  // 直接调用通义千问API
  async callTongyiAI(prompt) {
    return new Promise((resolve) => {
      const API_KEY = 'sk-f713de3a7c844a71aa60d35a6d9b2351';
      const API_URL = 'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions';

      wx.request({
        url: API_URL,
        method: 'POST',
        header: {
          'Authorization': `Bearer ${API_KEY}`,
          'Content-Type': 'application/json'
        },
        data: {
          model: 'qwen-turbo',
          messages: [
            {
              role: 'user',
              content: prompt
            }
          ],
          temperature: 0.3,
          max_tokens: 2000  // 增加到2000避免被截断
        },
        timeout: 60000, // 60秒超时
        success: (res) => {
          console.log('通义千问响应状态:', res.statusCode);
          console.log('通义千问响应数据:', JSON.stringify(res.data));

          if (res.statusCode === 200 && res.data && res.data.choices && res.data.choices[0]) {
            const aiContent = res.data.choices[0].message.content;
            console.log('AI返回内容长度:', aiContent.length);
            console.log('AI返回内容:', aiContent);
            resolve(aiContent);
          } else {
            console.error('通义千问返回错误:', res.data);
            resolve(null);
          }
        },
        fail: (err) => {
          console.error('API请求失败:', err);
          resolve(null);
        }
      });
    });
  },

  // 解析AI响应
  parseAIResponse(response) {
    try {
      // 检查是否被截断
      if (!response.trim().endsWith('}')) {
        console.error('AI响应被截断，未完整返回');
        console.error('响应内容:', response);
        return null;
      }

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
      console.error('响应内容:', response);
      return null;
    }
  },

  // 构建AI提示词
  buildPrompt(tasks, projects, month, year) {
    const pendingTasks = tasks.filter(t => !t.completed);
    const pendingProjects = projects.filter(p => !p.completed);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // 进一步简化提示词，只生成未来3-5天的计划，加快速度
    let prompt = `生成${year}年${month + 1}月学习计划，从${today.toISOString().split('T')[0]}开始，只规划接下来5天。\n\n`;

    prompt += `规则:周一至四晚2小时,周五晚1小时,周末上午1h下午2h晚上2h。\n`;
    prompt += `时长:homework1h/ia1.5h/ee2h/cas1h/exam1.5h/competition2h/other0.75h。\n\n`;

    if (pendingTasks.length > 0) {
      prompt += `任务:\n`;
      pendingTasks.forEach((task, index) => {
        prompt += `${index + 1}. ${task.title}, 优先级:${task.priority}, 类型:${task.type}, id:${task.id}\n`;
      });
    }

    if (pendingProjects.length > 0) {
      prompt += `项目:\n`;
      pendingProjects.forEach((project, index) => {
        prompt += `${index + 1}. ${project.name}, 类型:${project.type}\n`;
      });
    }

    prompt += `\n返回JSON: {"plans":{"日期":{"date":"日期","tasks":[{"id":"id","title":"标题","priority":"优先级","type":"类型","estimatedHours":数字}],"timeSlots":[{"period":"时间段","tasks":[{"id":"id","title":"标题","priority":"优先级","suggestedTime":"时间","estimatedDuration":"时长"}],"focus":"重点"}]}}}`;

    return prompt;
  }
};

module.exports = AIService;
